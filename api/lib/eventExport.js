import writeExcelFile from 'write-excel-file/node'

const DATE_LABEL = new Intl.DateTimeFormat('es-ES', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Madrid',
})

function buildRows(fields, registrations) {
  const header = [
    'Fecha de inscripción',
    'Nombre',
    'Correo',
    'Cuenta ESOLIUPO',
    ...fields.map((field) => field.label),
  ]
  const rows = registrations.map((registration) => [
    DATE_LABEL.format(registration.createdAt),
    registration.name,
    registration.email,
    registration.userId ? 'Sí' : 'No',
    ...fields.map((field) => {
      const answer = registration.answers[field.id]
      return Array.isArray(answer) ? answer.join(', ') : (answer ?? '')
    }),
  ])
  return { header, rows }
}

function toCsvCell(value) {
  if (typeof value === 'number') return String(value).replace('.', ',')
  const safe = /^\s*[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

export function renderCsv(fields, registrations) {
  const { header, rows } = buildRows(fields, registrations)
  const lines = [header, ...rows].map((row) => row.map(toCsvCell).join(';'))
  return `﻿${lines.join('\r\n')}\r\n`
}

export async function renderXlsx(fields, registrations) {
  const { header, rows } = buildRows(fields, registrations)
  const data = [
    header.map((value) => ({ type: String, value, fontWeight: 'bold' })),
    ...rows.map((row) =>
      row.map((value) => {
        if (value === '') return null
        return typeof value === 'number'
          ? { type: Number, value }
          : { type: String, value, wrap: true }
      }),
    ),
  ]
  return writeExcelFile(data, {
    sheet: 'Inscritos',
    columns: header.map((_, index) => ({ width: index === 0 ? 20 : 30 })),
    stickyRowsCount: 1,
  }).toBuffer()
}
