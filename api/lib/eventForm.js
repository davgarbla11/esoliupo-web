import crypto from 'crypto'

const FIELD_TYPES = new Set([
  'short_text',
  'long_text',
  'number',
  'date',
  'single_choice',
  'multiple_choice',
  'dropdown',
])
const CHOICE_TYPES = new Set(['single_choice', 'multiple_choice', 'dropdown'])
const UUID_PATTERN = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ud800-\udfff￾￿]/gu
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MAX_FIELDS = 30
const MAX_OPTIONS = 30
const MAX_CAPACITY = 100000
const MAX_SHORT_TEXT = 300
const MAX_LONG_TEXT = 3000

export function cleanText(value) {
  return typeof value === 'string' ? value.replace(CONTROL_CHARS, '').trim() : ''
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeField(field, position) {
  if (!isPlainObject(field) || !FIELD_TYPES.has(field.type)) {
    return { error: `El tipo del campo ${position} no es válido.` }
  }

  const label = cleanText(field.label)
  const help = cleanText(field.help)
  if (!label) {
    return { error: `Escribe la pregunta del campo ${position}.` }
  }
  if (label.length > 200 || help.length > 300) {
    return { error: `El texto del campo «${label.slice(0, 40)}» es demasiado largo.` }
  }

  let options = []
  if (CHOICE_TYPES.has(field.type)) {
    options = Array.isArray(field.options) ? field.options.map(cleanText) : []
    if (options.length === 0 || options.some((option) => !option)) {
      return { error: `El campo «${label}» necesita opciones y ninguna puede estar vacía.` }
    }
    if (options.length > MAX_OPTIONS || options.some((option) => option.length > 200)) {
      return { error: `Las opciones del campo «${label}» superan el límite permitido.` }
    }
    if (new Set(options).size !== options.length) {
      return { error: `El campo «${label}» tiene opciones repetidas.` }
    }
  }

  return {
    value: {
      id:
        typeof field.id === 'string' && UUID_PATTERN.test(field.id)
          ? field.id
          : crypto.randomUUID(),
      type: field.type,
      label,
      help,
      required: field.required === true,
      options,
    },
  }
}

export function normalizeForm(form) {
  if (!isPlainObject(form) || typeof form.enabled !== 'boolean') {
    return { error: 'El formulario de inscripción no es válido.' }
  }
  if (!form.enabled) {
    return { value: { enabled: false } }
  }
  if (typeof form.membersOnly !== 'boolean') {
    return { error: 'Indica quién puede inscribirse.' }
  }
  if (!Number.isInteger(form.capacity) || form.capacity < 1 || form.capacity > MAX_CAPACITY) {
    return { error: 'El aforo máximo debe ser un número entero mayor que cero.' }
  }
  if (!Array.isArray(form.fields) || form.fields.length > MAX_FIELDS) {
    return { error: `El formulario puede tener como máximo ${MAX_FIELDS} campos.` }
  }

  const fields = []
  for (const [index, field] of form.fields.entries()) {
    const result = normalizeField(field, index + 1)
    if (result.error) return result
    fields.push(result.value)
  }
  if (new Set(fields.map((field) => field.id)).size !== fields.length) {
    return { error: 'El formulario tiene campos duplicados.' }
  }

  return {
    value: { enabled: true, membersOnly: form.membersOnly, capacity: form.capacity, fields },
  }
}

function validateAnswer(field, raw) {
  const invalid = { error: `La respuesta a «${field.label}» no es válida.` }

  if (field.type === 'multiple_choice') {
    const values = raw ?? []
    if (!Array.isArray(values) || values.some((value) => !field.options.includes(value))) {
      return invalid
    }
    const selected = field.options.filter((option) => values.includes(option))
    return { value: selected, empty: selected.length === 0 }
  }

  if (field.type === 'number') {
    if (raw === undefined || raw === null || raw === '') return { empty: true }
    if (typeof raw !== 'number' && typeof raw !== 'string') return invalid
    const value = typeof raw === 'string' ? Number(raw.trim() || NaN) : raw
    return Number.isFinite(value) ? { value, empty: false } : invalid
  }

  if (raw !== undefined && raw !== null && typeof raw !== 'string') return invalid
  const value = cleanText(raw)
  if (!value) return { empty: true }

  if (field.type === 'date') {
    const date = new Date(`${value}T00:00:00Z`)
    const matches =
      DATE_PATTERN.test(value) &&
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    return matches ? { value, empty: false } : invalid
  }
  if (CHOICE_TYPES.has(field.type)) {
    return field.options.includes(value) ? { value, empty: false } : invalid
  }

  const limit = field.type === 'long_text' ? MAX_LONG_TEXT : MAX_SHORT_TEXT
  if (value.length > limit) {
    return { error: `La respuesta a «${field.label}» supera los ${limit} caracteres.` }
  }
  return { value, empty: false }
}

export function validateAnswers(fields, answers) {
  const input = answers ?? {}
  if (!isPlainObject(input)) {
    return { error: 'Las respuestas no son válidas.' }
  }

  const knownIds = new Set(fields.map((field) => field.id))
  if (Object.keys(input).some((key) => !knownIds.has(key))) {
    return { error: 'El formulario ha cambiado. Recarga la página e inténtalo de nuevo.' }
  }

  const value = {}
  for (const field of fields) {
    const result = validateAnswer(field, input[field.id])
    if (result.error) return { error: result.error }
    if (result.empty) {
      if (field.required) return { error: `El campo «${field.label}» es obligatorio.` }
      continue
    }
    value[field.id] = result.value
  }
  return { value }
}

export function validateIdentity(body) {
  const name = cleanText(body?.name)
  const email = cleanText(body?.email).toLowerCase()

  if (!name || name.length > 120) {
    return { error: 'Escribe tu nombre.' }
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { error: 'Introduce un correo válido.' }
  }
  return { value: { name, email } }
}
