import { hasPermission, isAtLeast } from '../lib/rbac.js'
import { findSessionUser } from '../lib/session.js'

const ALLOWED_DURING_FORCED_PASSWORD_CHANGE = new Set([
  '/api/auth/me',
  '/api/auth/logout',
  '/api/auth/change-password',
])

export async function requireAuth(req, res, next) {
  if (!req.cookies?.token) {
    return res.status(401).json({ error: 'No autenticado.' })
  }

  const user = await findSessionUser(req)
  if (!user) {
    return res.status(401).json({ error: 'Sesión inválida o caducada.' })
  }

  if (
    user.mustChangePassword &&
    !ALLOWED_DURING_FORCED_PASSWORD_CHANGE.has(req.originalUrl.split('?')[0])
  ) {
    return res.status(403).json({
      error: 'Debes cambiar tu contraseña antes de continuar.',
      code: 'PASSWORD_CHANGE_REQUIRED',
    })
  }

  req.user = { sub: user.id, role: user.role, email: user.email }
  next()
}

export async function optionalAuth(req, res, next) {
  const user = await findSessionUser(req)
  if (user && !user.mustChangePassword) {
    req.user = { sub: user.id, role: user.role, email: user.email }
  }
  next()
}

export function requireRole(minRole) {
  return (req, res, next) => {
    if (!req.user || !isAtLeast(req.user.role, minRole)) {
      return res.status(403).json({ error: 'No tienes permisos para esto.' })
    }
    next()
  }
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user || !hasPermission(req.user.role, permission)) {
      return res.status(403).json({ error: 'No tienes permisos para esto.' })
    }
    next()
  }
}

export function requireSelfOrPermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado.' })
    }
    const isSelf = req.params.id === req.user.sub
    if (!isSelf && !hasPermission(req.user.role, permission)) {
      return res.status(403).json({ error: 'No tienes permisos para esto.' })
    }
    next()
  }
}
