import prisma from './prisma.js'
import { signAuthToken, verifyAuthToken } from './jwt.js'

export const REVOKE_SESSIONS = { sessionVersion: { increment: 1 } }

const COOKIE_NAME = 'token'
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  }
}

export function startSession(res, user) {
  const token = signAuthToken({ sub: user.id, sv: user.sessionVersion })
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: COOKIE_MAX_AGE })
}

export function clearSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions())
}

export async function findSessionUser(req) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return null

  let payload
  try {
    payload = verifyAuthToken(token)
  } catch {
    return null
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  if (!user?.active || (payload.sv ?? 0) !== user.sessionVersion) return null
  return user
}
