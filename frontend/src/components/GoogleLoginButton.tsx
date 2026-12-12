import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { GOOGLE_CLIENT_ID } from '../config/site'
import type { GoogleCredentialResponse } from '../types/google-identity'

const SCRIPT_URL = 'https://accounts.google.com/gsi/client'

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.google) return resolve()
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error('google'))
    }
    document.head.append(script)
  })
}

function GoogleLoginButton({
  onCredential,
  onError,
}: {
  onCredential: (credential: string) => void
  onError: (message: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onCredential)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle')

  useEffect(() => {
    callbackRef.current = onCredential
  })

  async function handleLoad() {
    setStatus('loading')
    try {
      await loadScript()
      if (!window.google || !containerRef.current) throw new Error('google')
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: GoogleCredentialResponse) => callbackRef.current(response.credential),
      })
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        width: 320,
      })
      setStatus('ready')
    } catch {
      setStatus('idle')
      onError('No se ha podido cargar el acceso con Google.')
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div ref={containerRef} />
      {status !== 'ready' && (
        <>
          <button
            type="button"
            onClick={handleLoad}
            disabled={status === 'loading'}
            className="flex w-full max-w-80 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-medium text-white hover:bg-white/10 disabled:opacity-70"
          >
            {status === 'loading' && <Loader2 size={16} className="animate-spin" />}
            Continuar con Google
          </button>
          <p className="text-center text-xs text-white/40">
            Al pulsarlo se cargará Google, que puede usar sus propias cookies.
          </p>
        </>
      )}
    </div>
  )
}

export default GoogleLoginButton
