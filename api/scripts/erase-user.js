import '../lib/loadEnv.js'
import fs from 'fs'
import prisma from '../lib/prisma.js'
import { avatarPath } from '../lib/storage.js'

const [email] = process.argv.slice(2).filter((arg) => !arg.startsWith('--'))
const apply = process.argv.includes('--apply')

async function run() {
  if (!email) {
    return console.error('Uso: node scripts/erase-user.js correo@ejemplo.com [--apply]')
  }

  const byEmail = { email: { equals: email, mode: 'insensitive' } }
  const user = await prisma.user.findFirst({ where: byEmail })
  const userId = user?.id ?? ''
  const registrations = { OR: [byEmail, { userId }] }
  const logs = { OR: [{ userEmail: byEmail.email }, { userId }] }

  console.log(`Datos de ${email}:`)
  console.log(`- Cuenta: ${user ? `${user.name} (${user.role})` : 'no tiene'}`)
  console.log(`- Inscripciones a eventos: ${await prisma.eventRegistration.count({ where: registrations })}`)
  console.log(`- Mensajes de contacto: ${await prisma.contactMessage.count({ where: byEmail })}`)
  console.log(`- Solicitudes de alta: ${await prisma.membershipRequest.count({ where: byEmail })}`)
  console.log(`- Registros de auditoría que se anonimizarán: ${await prisma.auditLog.count({ where: logs })}`)

  if (user?.active) {
    return console.error('La cuenta sigue activa. Dala de baja antes de borrarla.')
  }
  const trainings = await prisma.training.count({ where: { instructorId: userId } })
  if (trainings > 0) {
    return console.error(`Imparte ${trainings} formaciones. Asígnalas antes a otra persona.`)
  }
  if (!apply) {
    return console.log('No se ha borrado nada. Añade --apply para borrarlo. No se puede deshacer.')
  }

  await prisma.$transaction([
    prisma.eventRegistration.deleteMany({ where: registrations }),
    prisma.contactMessage.deleteMany({ where: byEmail }),
    prisma.membershipRequest.deleteMany({ where: byEmail }),
    prisma.auditLog.updateMany({ where: logs, data: { userEmail: 'cuenta eliminada', ip: '-' } }),
    prisma.user.deleteMany({ where: { id: userId } }),
  ])
  if (user) fs.rmSync(avatarPath(userId), { force: true })
  console.log('Borrado.')
}

await run().finally(() => prisma.$disconnect())
