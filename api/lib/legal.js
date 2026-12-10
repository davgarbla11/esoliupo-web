export const LEGAL_VERSION = '2026-12-10'
export const PRIVACY_REQUIRED_ERROR =
  'Debes confirmar que has leído la información sobre protección de datos.'

export function hasAcceptedPrivacy(body) {
  return body?.privacyAccepted === true
}

export function privacyRecord() {
  return { privacyVersion: LEGAL_VERSION, privacyAcceptedAt: new Date() }
}
