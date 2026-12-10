import crypto from 'crypto'
import fs from 'fs/promises'
import sharp from 'sharp'
import { renderEventPublishedEmail } from '../lib/emailTemplates.js'
import { normalizeForm } from '../lib/eventForm.js'
import { lockEvent, TRANSACTION_OPTIONS, toRegistrationSummary } from '../lib/events.js'
import { sendMail } from '../lib/mailer.js'
import prisma from '../lib/prisma.js'
import {
  eventContentImagePath,
  eventContentImageUrl,
  eventCoverPath,
  eventCoverUrl,
} from '../lib/storage.js'

const EVENT_INCLUDE = { form: true, _count: { select: { registrations: true } } }

function toPublicEvent(event) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    place: event.place,
    date: event.date,
    content: event.content,
    coverImageUrl: event.coverImageUrl,
    published: event.published,
    notifiedAt: event.notifiedAt,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
    registration: toRegistrationSummary(event),
  }
}

function toManagedEvent(event) {
  return {
    ...toPublicEvent(event),
    formLocked: Boolean(event.firstPublishedAt),
    registrationCount: event._count.registrations,
    form: event.form
      ? {
          enabled: event.form.enabled,
          membersOnly: event.form.membersOnly,
          capacity: event.form.capacity,
          fields: event.form.fields,
        }
      : null,
  }
}

function extractContentImageFilenames(html) {
  if (!html) return new Set()
  const matches = html.matchAll(/\/api\/uploads\/events\/content\/([a-f0-9-]+\.webp)/g)
  return new Set(Array.from(matches, (m) => m[1]))
}

async function deleteContentImages(filenames) {
  for (const filename of filenames) {
    try {
      await fs.unlink(eventContentImagePath(filename))
    } catch (err) {
      if (err.code !== 'ENOENT') {
        console.error('[storage] no se ha podido borrar la imagen', filename, err)
      }
    }
  }
}

async function deleteCoverImage(id) {
  try {
    await fs.unlink(eventCoverPath(id))
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('[storage] no se ha podido borrar la portada del evento', id, err)
    }
  }
}

function validateEventFields(body) {
  const { title, description, place, date } = body

  if (!title?.trim() || !description?.trim() || !place?.trim()) {
    return 'Nombre, descripción y lugar son obligatorios.'
  }
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return 'La fecha no es válida.'
  }
  return null
}

export async function listPublicEvents(req, res) {
  const events = await prisma.event.findMany({
    where: { published: true },
    include: EVENT_INCLUDE,
    orderBy: { date: 'desc' },
  })
  res.json({ events: events.map(toPublicEvent) })
}

export async function listEvents(req, res) {
  const events = await prisma.event.findMany({
    include: EVENT_INCLUDE,
    orderBy: { date: 'desc' },
  })
  res.json({ events: events.map(toManagedEvent) })
}

export async function getEvent(req, res) {
  const { id } = req.params

  const event = await prisma.event.findUnique({ where: { id }, include: EVENT_INCLUDE })
  if (!event) {
    return res.status(404).json({ error: 'Evento no encontrado.' })
  }

  res.json({ event: toManagedEvent(event) })
}

export async function createEvent(req, res) {
  const error = validateEventFields(req.body)
  if (error) {
    return res.status(400).json({ error })
  }

  const { title, description, place, date, content, form } = req.body

  const normalized = form === undefined ? null : normalizeForm(form)
  if (normalized?.error) {
    return res.status(400).json({ error: normalized.error })
  }

  const event = await prisma.event.create({
    data: {
      title: title.trim(),
      description: description.trim(),
      place: place.trim(),
      date: new Date(date),
      content: content ?? '',
      ...(normalized?.value.enabled && { form: { create: normalized.value } }),
    },
    include: EVENT_INCLUDE,
  })

  res.status(201).json({ event: toManagedEvent(event) })
}

async function saveEventForm(tx, eventId, form) {
  if (!form.enabled) {
    await tx.eventForm.updateMany({ where: { eventId }, data: { enabled: false } })
    return
  }
  await tx.eventForm.upsert({
    where: { eventId },
    create: { eventId, ...form },
    update: form,
  })
}

export async function updateEvent(req, res) {
  const { id } = req.params
  const { title, description, place, date, content, published, form } = req.body

  const data = {}
  if (title !== undefined) data.title = title.trim()
  if (description !== undefined) data.description = description.trim()
  if (place !== undefined) data.place = place.trim()
  if (date !== undefined) {
    if (Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({ error: 'La fecha no es válida.' })
    }
    data.date = new Date(date)
  }
  if (content !== undefined) data.content = content
  if (published !== undefined) {
    if (typeof published !== 'boolean') {
      return res.status(400).json({ error: 'Estado de publicación inválido.' })
    }
    data.published = published
  }

  const normalized = form === undefined ? null : normalizeForm(form)
  if (normalized?.error) {
    return res.status(400).json({ error: normalized.error })
  }

  const { event, previousContent, status, error } = await prisma.$transaction(async (tx) => {
    await lockEvent(tx, id)

    const existing = await tx.event.findUnique({ where: { id } })
    if (!existing) {
      return { status: 404, error: 'Evento no encontrado.' }
    }

    if (normalized) {
      if (existing.firstPublishedAt) {
        return {
          status: 409,
          error: 'El evento ya se ha publicado y su formulario no se puede modificar.',
        }
      }
      await saveEventForm(tx, id, normalized.value)
    }

    if (published && !existing.firstPublishedAt) {
      data.firstPublishedAt = new Date()
    }

    return {
      previousContent: existing.content,
      event: await tx.event.update({ where: { id }, data, include: EVENT_INCLUDE }),
    }
  }, TRANSACTION_OPTIONS)

  if (error) {
    return res.status(status).json({ error })
  }

  if (content !== undefined) {
    const oldImages = extractContentImageFilenames(previousContent)
    const newImages = extractContentImageFilenames(content)
    const removed = [...oldImages].filter((filename) => !newImages.has(filename))
    await deleteContentImages(removed)
  }

  res.json({ event: toManagedEvent(event) })
}

export async function notifyEventPublished(req, res) {
  const { id } = req.params

  const event = await prisma.event.findUnique({ where: { id } })
  if (!event) {
    return res.status(404).json({ error: 'Evento no encontrado.' })
  }
  if (!event.published) {
    return res.status(400).json({ error: 'El evento no está publicado.' })
  }

  const recipients = await prisma.user.findMany({
    where: { active: true, notifyEvents: true },
    select: { email: true },
  })

  const html = renderEventPublishedEmail({
    title: event.title,
    date: event.date,
    place: event.place,
    description: event.description,
  })

  let sent = 0
  for (const recipient of recipients) {
    try {
      await sendMail({ to: recipient.email, subject: `Nuevo evento: ${event.title}`, html })
      sent += 1
    } catch (err) {
      console.error('[mail] no se ha podido notificar a', recipient.email, err)
    }
  }

  await prisma.event.update({ where: { id }, data: { notifiedAt: new Date() } })

  res.json({ sent, total: recipients.length })
}

export async function deleteEvent(req, res) {
  const { id } = req.params

  const existing = await prisma.event.findUnique({ where: { id } })
  if (!existing) {
    return res.status(404).json({ error: 'Evento no encontrado.' })
  }

  const deleted = await prisma.$transaction(async (tx) => {
    await lockEvent(tx, id)
    const registrations = await tx.eventRegistration.count({ where: { eventId: id } })
    if (registrations > 0) return false
    await tx.event.deleteMany({ where: { id } })
    return true
  }, TRANSACTION_OPTIONS)
  if (!deleted) {
    return res.status(409).json({
      error: 'Este evento tiene personas inscritas. Exporta y elimina sus inscripciones antes de borrarlo, u ocúltalo.',
    })
  }

  if (existing.coverImageUrl) {
    await deleteCoverImage(id)
  }
  await deleteContentImages(extractContentImageFilenames(existing.content))

  res.status(204).end()
}

export async function uploadEventCover(req, res) {
  const { id } = req.params

  if (!req.file) {
    return res.status(400).json({ error: 'No se ha recibido ninguna imagen.' })
  }

  const existing = await prisma.event.findUnique({ where: { id } })
  if (!existing) {
    return res.status(404).json({ error: 'Evento no encontrado.' })
  }

  const resized = await sharp(req.file.buffer)
    .resize(1600, 900, { fit: 'cover' })
    .webp({ quality: 82 })
    .toBuffer()

  await fs.writeFile(eventCoverPath(id), resized)

  const event = await prisma.event.update({
    where: { id },
    data: { coverImageUrl: eventCoverUrl(req, id) },
    include: EVENT_INCLUDE,
  })

  res.json({ event: toManagedEvent(event) })
}

export async function uploadEventContentImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No se ha recibido ninguna imagen.' })
  }

  const resized = await sharp(req.file.buffer)
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer()

  const filename = `${crypto.randomUUID()}.webp`
  await fs.writeFile(eventContentImagePath(filename), resized)

  res.status(201).json({ url: eventContentImageUrl(req, filename) })
}
