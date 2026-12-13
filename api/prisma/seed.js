import '../lib/loadEnv.js'
import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma.js'
import { ROLES } from '../lib/rbac.js'
import { REVOKE_SESSIONS } from '../lib/session.js'

if (process.env.NODE_ENV === 'production') {
  const seedPassword = process.env.SEED_ADMIN_PASSWORD ?? ''
  if (seedPassword.length < 16 || seedPassword === 'admin12345') {
    console.error('En producción, SEED_ADMIN_PASSWORD debe tener al menos 16 caracteres.')
    process.exit(1)
  }
}

const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@esoliupo.org'
const password = process.env.SEED_ADMIN_PASSWORD ?? 'admin12345'
const name = 'Administrador ESOLIUPO'

const passwordHash = await bcrypt.hash(password, 10)

const admin = await prisma.user.upsert({
  where: { email },
  update: { role: ROLES.ADMINISTRADOR, passwordHash, active: true, ...REVOKE_SESSIONS },
  create: { email, passwordHash, name, role: ROLES.ADMINISTRADOR },
})

console.log(`Administrador listo: ${admin.email} (${admin.role})`)

await prisma.$disconnect()
