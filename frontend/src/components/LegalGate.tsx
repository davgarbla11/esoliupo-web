import { isAxiosError } from 'axios'
import { CircleAlert, Loader2, LogOut, ShieldCheck } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import HeroBackground from './HeroBackground'
import PrivacyNotice from './PrivacyNotice'

function LegalGate({ children }: { children: ReactNode }) {
  const { user, refreshUser, logout } = useAuth()
  const [accepted, setAccepted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (!user || user.legalAccepted) return <>{children}</>

  const canChooseVisibility = user.role === 'SOCIO' || user.role === 'COLABORADOR_EXTERNO'

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.post('/auth/accept-legal', {
        privacyAccepted: accepted,
        ...(canChooseVisibility && { showInMembersList: visible }),
      })
      await refreshUser()
    } catch (err) {
      const message = isAxiosError<{ error?: string }>(err) ? err.response?.data.error : undefined
      setError(message ?? 'No se ha podido guardar. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  return (
    <div className="relative min-h-screen">
      <HeroBackground />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-lg space-y-5 rounded-2xl border border-white/10 bg-black/60 p-8"
        >
          <div className="text-center">
            <ShieldCheck size={32} className="mx-auto text-gold-400" />
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
              Tus datos en ESOLIUPO
            </h1>
            <p className="mt-1 text-sm text-white/60">
              Antes de continuar, revisa cómo tratamos tus datos y las condiciones de uso.
            </p>
          </div>

          <PrivacyNotice
            purpose="gestionar tu pertenencia a la asociación, tu cuenta y tu participación en actividades, y enviarte avisos que puedes desactivar en tu perfil."
            basis="la relación asociativa, las obligaciones legales y el interés legítimo para los avisos."
            anchor="socios"
            checked={accepted}
            onChange={setAccepted}
          >
            He leído la información sobre protección de datos y acepto los{' '}
            <a href="/terminos" target="_blank" rel="noopener" className="text-gold-400 underline">
              términos y condiciones
            </a>
            .
          </PrivacyNotice>

          {canChooseVisibility && (
            <label className="flex items-start gap-2 text-sm text-white/80">
              <input
                type="checkbox"
                checked={visible}
                onChange={(event) => setVisible(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-gold-400"
              />
              <span>
                Quiero que mi nombre, foto, estudios y redes aparezcan en «Quiénes somos».
                <span className="block text-xs text-white/50">
                  Es opcional y puedes cambiarlo en tu perfil.
                </span>
              </span>
            </label>
          )}

          {error && (
            <p role="alert" className="flex items-center gap-2 text-sm text-red-400">
              <CircleAlert size={14} className="shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !accepted}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-neutral-900 disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Continuar
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="mx-auto flex items-center gap-2 text-sm text-white/60 hover:text-white"
          >
            <LogOut size={14} />
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  )
}

export default LegalGate
