import { Prisma } from '@prisma/client'
import { renderCsv, renderXlsx } from '../lib/eventExport.js'
import { validateAnswers, validateIdentity } from '../lib/eventForm.js'
import { lockEvent, TRANSACTION_OPTIONS, toRegistrationSummary } from '../lib/events.js'
import { hasAcceptedPrivacy, PRIVACY_REQUIRED_ERROR, privacyRecord } from '../lib/legal.js'
import prisma from '../lib/prisma.js'

const EVENT_WITH_FORM = { form: true, _count: { select: { registrations: true } } }
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const STATUS_ERRORS = {
  full: 'El aforo está completo.',
  closed: 'El plazo de inscripción ha terminado.',
}

async function findOpenEvent(client, id) {
  const event = await client.event.findUnique({ where: { id }, include: EVENT_WITH_FORM })
  return event?.published && event.form?.enabled ? event : null
}

export async function getPublicRegistrationForm(req, res) {
  const event = await findOpenEvent(prisma, req.params.id)
  if (!event) {
    return res.status(404).json({ error: 'Este evento no tiene inscripción abierta.' })
  }

  const existing = req.user
    ? await prisma.eventRegistration.findFirst({
        where: {
          eventId: event.id,
          OR: [{ userId: req.user.sub }, { email: req.user.email.toLowerCase() }],
        },
        select: { id: true },
      })
    : null

  res.set('Cache-Control', 'no-store')
  res.json({
    event: { id: event.id, title: event.title, place: event.place, date: event.date },
    registration: toRegistrationSummary(event),
    fields: event.form.membersOnly && !req.user ? [] : event.form.fields,
    registered: Boolean(existing),
  })
}

export async function createRegistration(req, res) {
  const { id } = req.params

  const event = await findOpenEvent(prisma, id)
  if (!event) {
    return res.status(404).json({ error: 'Este evento no tiene inscripción abierta.' })
  }
  if (event.form.membersOnly && !req.user) {
    return res.status(401).json({ error: 'Inicia sesión con tu cuenta de socio para inscribirte.' })
  }
  if (!hasAcceptedPrivacy(req.body)) {
    return res.status(400).json({ error: PRIVACY_REQUIRED_ERROR })
  }

  let identity
  if (req.user) {
    const user = await prisma.user.findUnique({ where: { id: req.user.sub } })
    identity = { name: user.name, email: user.email.toLowerCase(), userId: user.id }
  } else {
    const result = validateIdentity(req.body)
    if (result.error) {
      return res.status(400).json({ error: result.error })
    }
    identity = { ...result.value, userId: null }
  }

  const answers = validateAnswers(event.form.fields, req.body?.answers)
  if (answers.error) {
    return res.status(400).json({ error: answers.error })
  }

  let outcome
  try {
    outcome = await prisma.$transaction(async (tx) => {
      await lockEvent(tx, id)

      const current = await findOpenEvent(tx, id)
      if (!current) {
        return { status: 404, error: 'Este evento no tiene inscripción abierta.' }
      }

      const duplicate = await tx.eventRegistration.findFirst({
        where: {
          eventId: id,
          OR: [
            { email: identity.email },
            ...(identity.userId ? [{ userId: identity.userId }] : []),
          ],
        },
        select: { id: true },
      })
      if (duplicate) {
        return { status: 409, error: 'Ya hay una inscripción con ese correo en este evento.' }
      }

      const summary = toRegistrationSummary(current)
      if (summary.status !== 'open') {
        return { status: 409, error: STATUS_ERRORS[summary.status] }
      }

      await tx.eventRegistration.create({
        data: { eventId: id, ...identity, answers: answers.value, ...privacyRecord() },
      })
      return {
        status: 201,
        registration: toRegistrationSummary({
          ...current,
          _count: { registrations: current._count.registrations + 1 },
        }),
      }
    }, TRANSACTION_OPTIONS)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return res
        .status(409)
        .json({ error: 'Ya hay una inscripción con ese correo en este evento.' })
    }
    throw err
  }

  if (outcome.error) {
    return res.status(outcome.status).json({ error: outcome.error })
  }
  res.status(201).json({ registration: outcome.registration })
}

async function findEventWithRegistrations(id) {
  return prisma.event.findUnique({
    where: { id },
    include: { ...EVENT_WITH_FORM, registrations: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] } },
  })
}

export async function listRegistrations(req, res) {
  const event = await findEventWithRegistrations(req.params.id)
  if (!event) {
    return res.status(404).json({ error: 'Evento no encontrado.' })
  }

  res.set('Cache-Control', 'no-store')
  res.json({
    event: { id: event.id, title: event.title, place: event.place, date: event.date },
    registration: toRegistrationSummary(event),
    fields: event.form?.fields ?? [],
    registrations: event.registrations.map((registration) => ({
      id: registration.id,
      name: registration.name,
      email: registration.email,
      hasAccount: Boolean(registration.userId),
      answers: registration.answers,
      createdAt: registration.createdAt,
    })),
  })
}

export async function exportRegistrations(req, res) {
  const { format } = req.query
  if (format !== 'csv' && format !== 'xlsx') {
    return res.status(400).json({ error: 'Formato de exportación no válido.' })
  }

  const event = await findEventWithRegistrations(req.params.id)
  if (!event) {
    return res.status(404).json({ error: 'Evento no encontrado.' })
  }

  const fields = event.form?.fields ?? []
  const body =
    format === 'csv'
      ? renderCsv(fields, event.registrations)
      : await renderXlsx(fields, event.registrations)

  res.set('Cache-Control', 'no-store')
  res.type(format === 'csv' ? 'text/csv; charset=utf-8' : XLSX_MIME)
  res.attachment(`inscritos.${format}`)
  res.send(body)
}

export async function deleteRegistration(req, res) {
  const { id, registrationId } = req.params

  const { count } = await prisma.eventRegistration.deleteMany({
    where: { id: registrationId, eventId: id },
  })
  if (count === 0) {
    return res.status(404).json({ error: 'Inscripción no encontrada.' })
  }
  res.status(204).end()
}
