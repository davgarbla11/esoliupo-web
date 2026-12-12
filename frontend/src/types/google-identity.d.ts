export type GoogleCredentialResponse = {
  credential: string
}

declare global {
  interface Window {
    __ESOLIUPO_CONFIG__?: { googleClientId?: string }
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string
            callback: (response: GoogleCredentialResponse) => void
          }) => void
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
        }
      }
    }
  }
}
