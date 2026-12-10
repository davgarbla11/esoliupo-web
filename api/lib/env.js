const REQUIRED = [
  'DATABASE_URL',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'CORS_ORIGIN',
  'SITE_URL',
  'TRUST_PROXY',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_WORKSPACE_DOMAIN',
]
const MIN_SECRET_LENGTH = 32

export function assertProductionEnv(env = process.env) {
  if (env.NODE_ENV !== 'production') return

  const problems = REQUIRED.filter((name) => !env[name]?.trim()).map((name) => `falta ${name}`)
  for (const name of ['DATABASE_URL', 'JWT_SECRET', 'GOOGLE_CLIENT_ID']) {
    if (/change-me|your-google/.test(env[name] ?? '')) {
      problems.push(`${name} sigue con el valor de ejemplo`)
    }
  }
  if (env.JWT_SECRET && env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
    problems.push(`JWT_SECRET debe tener al menos ${MIN_SECRET_LENGTH} caracteres`)
  }
  for (const name of ['CORS_ORIGIN', 'SITE_URL']) {
    if (env[name] && !/^https:\/\/[^/]+$/.test(env[name])) {
      problems.push(`${name} debe ser https://dominio, sin barra final`)
    }
  }

  if (problems.length > 0) {
    console.error(`Configuración de producción incorrecta:\n- ${problems.join('\n- ')}`)
    process.exit(1)
  }
}
