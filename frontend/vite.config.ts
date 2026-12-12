import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => ({
  envDir: '..',
  plugins: [react(), tailwindcss()],
  define:
    command === 'serve'
      ? {
          'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(
            loadEnv(mode, '..', '').GOOGLE_CLIENT_ID ?? '',
          ),
        }
      : {},
  build: {
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
  },
}))
