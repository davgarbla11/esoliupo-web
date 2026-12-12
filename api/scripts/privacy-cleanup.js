import '../lib/loadEnv.js'
import prisma from '../lib/prisma.js'

const apply = process.argv.includes('--apply')
const limit = new Date()
limit.setMonth(limit.getMonth() - 12)

const targets = [
  ['Inscripciones a eventos', prisma.eventRegistration, { event: { date: { lt: limit } } }],
  ['Inscripciones a formaciones', prisma.trainingEnrollment, { training: { date: { lt: limit } } }],
  ['Mensajes de contacto', prisma.contactMessage, { createdAt: { lt: limit } }],
  ['Solicitudes de alta', prisma.membershipRequest, { createdAt: { lt: limit } }],
  ['Solicitudes de baja', prisma.leaveRequest, { createdAt: { lt: limit } }],
  ['Registro de auditoría', prisma.auditLog, { createdAt: { lt: limit } }],
  ['Enlaces de contraseña caducados', prisma.passwordResetToken, { expiresAt: { lt: new Date() } }],
]

console.log(`Datos con más de 12 meses (anteriores a ${limit.toISOString().slice(0, 10)}):`)
for (const [label, model, where] of targets) {
  const count = apply ? (await model.deleteMany({ where })).count : await model.count({ where })
  console.log(`- ${label}: ${count}`)
}
console.log(apply ? 'Borrados.' : 'No se ha borrado nada. Añade --apply para borrarlos.')

await prisma.$disconnect()
