const APP_VERSION = import.meta.env.VITE_APP_VERSION || 'dev'

export const VERSION_LABEL = APP_VERSION === 'dev' ? 'desarrollo' : `v${APP_VERSION}`

export const GOOGLE_CLIENT_ID =
  window.__ESOLIUPO_CONFIG__?.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

export const SITE_URL = 'https://esoliupo.org'

export const LEGAL_UPDATED = '10 de diciembre de 2026'

export const ASSOCIATION = {
  name: 'ESOLIUPO',
  legalName: 'Asociación de estudiantes de software libre UPO',
  taxId: 'G10744639',
  registry: '41-1-20432',
  address: 'Av. Rectora Rosario Valpuesta Fernández, 1, 41089 Dos Hermanas, Sevilla',
  email: 'info@esoliupo.org',
}
