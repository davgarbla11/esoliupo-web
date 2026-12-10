import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { renderPasswordResetLinkEmail } from '../lib/emailTemplates.js'
import { verifyGoogleToken } from '../lib/googleAuth.js'
import { LEGAL_VERSION, PRIVACY_REQUIRED_ERROR, hasAcceptedPrivacy } from '../lib/legal.js'
import { sendMail } from '../lib/mailer.js'
import prisma from '../lib/prisma.js'
import { clearSession, findSessionUser, REVOKE_SESSIONS, startSession } from '../lib/session.js'

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SITE_URL = process.env.SITE_URL ?? 'https://esoliupo.org'

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    photoUrl: user.photoUrl,
    studies: user.studies,
    linkedinUrl: user.linkedinUrl,
    githubUrl: user.githubUrl,
    notifyEvents: user.notifyEvents,
    showInMembersList: user.showInMembersList,
    mustChangePassword: user.mustChangePassword,
    legalAccepted: user.legalVersion === LEGAL_VERSION,
  }
}

export async function login(req, res) {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Correo y contraseña son obligatorios.' })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  const passwordMatches = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false

  if (!user || !passwordMatches) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
  }

  if (!user.active) {
    return res.status(403).json({ error: 'Tu cuenta ha sido dada de baja. Contacta con la asociación.' })
  }

  startSession(res, user)
  res.json({ user: toPublicUser(user) })
}

export async function googleLogin(req, res) {
  const { credential } = req.body

  if (!credential) {
    return res.status(400).json({ error: 'Falta el token de Google.' })
  }

  let payload
  try {
    payload = await verifyGoogleToken(credential)
  } catch {
    return res.status(401).json({ error: 'No se ha podido verificar la cuenta de Google.' })
  }

  if (!payload?.email || !payload.email_verified) {
    return res.status(401).json({ error: 'Tu cuenta de Google no tiene el correo verificado.' })
  }

  const workspaceDomain = process.env.GOOGLE_WORKSPACE_DOMAIN
  if (workspaceDomain) {
    const emailDomain = payload.email.split('@')[1]?.toLowerCase()
    if (payload.hd !== workspaceDomain && emailDomain !== workspaceDomain) {
      return res.status(403).json({ error: 'Solo se permiten cuentas de Google del dominio de la asociación.' })
    }
  }

  let user = await prisma.user.findUnique({ where: { email: payload.email } })

  if (!user) {
    const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10)
    user = await prisma.user.create({
      data: {
        email: payload.email,
        name: payload.name || payload.email,
        passwordHash: randomPasswordHash,
        photoUrl: payload.picture || null,
      },
    })
  }

  if (!user.active) {
    return res.status(403).json({ error: 'Tu cuenta ha sido dada de baja. Contacta con la asociación.' })
  }

  startSession(res, user)
  res.json({ user: toPublicUser(user) })
}

export async function logout(req, res) {
  const user = await findSessionUser(req)
  if (user) {
    await prisma.user.update({ where: { id: user.id }, data: REVOKE_SESSIONS })
  }
  clearSession(res)
  res.status(204).end()
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body ?? {}

  if (typeof newPassword !== 'string' || !newPassword) {
    return res.status(400).json({ error: 'Introduce la nueva contraseña.' })
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' })
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.sub } })
  if (!user) {
    return res.status(404).json({ error: 'Usuario no encontrado.' })
  }

  if (!user.mustChangePassword) {
    const matches =
      typeof currentPassword === 'string' &&
      (await bcrypt.compare(currentPassword, user.passwordHash))
    if (!matches) {
      return res.status(400).json({ error: 'La contraseña actual no es correcta.' })
    }
  }

  const passwordHash = await bcrypt.hash(newPassword, 10)
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, mustChangePassword: false, ...REVOKE_SESSIONS },
  })

  startSession(res, updated)
  res.json({ user: toPublicUser(updated) })
}

export async function acceptLegal(req, res) {
  if (!hasAcceptedPrivacy(req.body)) {
    return res.status(400).json({ error: PRIVACY_REQUIRED_ERROR })
  }
  const { showInMembersList } = req.body
  if (showInMembersList !== undefined && typeof showInMembersList !== 'boolean') {
    return res.status(400).json({ error: 'Preferencia inválida.' })
  }

  const user = await prisma.user.update({
    where: { id: req.user.sub },
    data: { legalVersion: LEGAL_VERSION, legalAcceptedAt: new Date(), showInMembersList },
  })
  res.json({ user: toPublicUser(user) })
}

export async function forgotPassword(req, res) {
  const { email } = req.body

  if (!email?.trim() || !EMAIL_PATTERN.test(email.trim())) {
    return res.status(400).json({ error: 'Introduce un correo válido.' })
  }

  const user = await prisma.user.findUnique({ where: { email: email.trim() } })

  if (user?.active) {
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    })

    const rawToken = crypto.randomBytes(32).toString('hex')
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    })

    const resetUrl = `${SITE_URL}/restablecer-contrasena?token=${rawToken}`
    try {
      await sendMail({
        to: user.email,
        subject: 'ESOLIUPO — restablecer tu contraseña',
        html: renderPasswordResetLinkEmail({ name: user.name, resetUrl }),
      })
    } catch (err) {
      console.error('[mail] no se ha podido enviar el enlace de restablecimiento a', user.email, err)
    }
  }

  res.json({ message: 'Si el correo existe en nuestro sistema, recibirás un enlace para restablecer tu contraseña.' })
}

export async function resetPasswordWithToken(req, res) {
  const { token, newPassword } = req.body

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Faltan datos.' })
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' })
  }

  const tokenHash = hashToken(token)
  const resetToken = await prisma.passwordResetToken.findUnique({ where: { tokenHash } })
  if (!resetToken) {
    return res.status(400).json({ error: 'El enlace no es válido o ha caducado.' })
  }

  const claim = await prisma.passwordResetToken.updateMany({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  })
  if (claim.count === 0) {
    return res.status(400).json({ error: 'El enlace no es válido o ha caducado.' })
  }

  const passwordHash = await bcrypt.hash(newPassword, 10)
  await prisma.user.update({
    where: { id: resetToken.userId },
    data: { passwordHash, mustChangePassword: false, ...REVOKE_SESSIONS },
  })
  await prisma.passwordResetToken.deleteMany({
    where: { userId: resetToken.userId, id: { not: resetToken.id } },
  })

  res.json({ message: 'Contraseña actualizada. Ya puedes iniciar sesión.' })
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.sub } })

  if (!user) {
    return res.status(404).json({ error: 'Usuario no encontrado.' })
  }

  res.json({ user: toPublicUser(user) })
}
