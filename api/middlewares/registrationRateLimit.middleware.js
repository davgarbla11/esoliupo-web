import rateLimit, { ipKeyGenerator } from 'express-rate-limit'

export const registrationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.sub ?? ipKeyGenerator(req.ip),
  message: { error: 'Demasiados intentos de inscripción. Inténtalo más tarde.' },
})
