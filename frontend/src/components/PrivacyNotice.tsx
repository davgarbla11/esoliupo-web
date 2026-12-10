import type { ReactNode } from 'react'
import { ASSOCIATION } from '../config/site'

function PrivacyNotice({
  purpose,
  basis,
  anchor,
  checked,
  onChange,
  children,
}: {
  purpose: string
  basis: string
  anchor: string
  checked: boolean
  onChange: (checked: boolean) => void
  children?: ReactNode
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-white/60">
      <p className="text-sm font-medium text-white/80">Protección de datos</p>
      <dl className="mt-2 space-y-1">
        <div>
          <dt className="inline font-medium text-white/80">Responsable: </dt>
          <dd className="inline">{ASSOCIATION.legalName || ASSOCIATION.name}.</dd>
        </div>
        <div>
          <dt className="inline font-medium text-white/80">Finalidad: </dt>
          <dd className="inline">{purpose}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-white/80">Base legal: </dt>
          <dd className="inline">{basis}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-white/80">Destinatarios: </dt>
          <dd className="inline">
            no se ceden a terceros salvo obligación legal. Acceden la Junta Directiva y los
            proveedores de alojamiento, seguridad web y correo.
          </dd>
        </div>
        <div>
          <dt className="inline font-medium text-white/80">Derechos: </dt>
          <dd className="inline">
            acceder, rectificar, suprimir, oponerte y otros, escribiendo a {ASSOCIATION.email}.
          </dd>
        </div>
      </dl>
      <p className="mt-2">
        <a
          href={`/privacidad#${anchor}`}
          target="_blank"
          rel="noopener"
          className="text-gold-400 underline"
        >
          Información completa sobre protección de datos
        </a>
      </p>
      <label className="mt-3 flex items-start gap-2 text-sm text-white/80">
        <input
          type="checkbox"
          required
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-gold-400"
        />
        <span>
          {children ?? 'He leído la información sobre protección de datos.'}
          <span className="text-gold-400"> *</span>
        </span>
      </label>
    </div>
  )
}

export default PrivacyNotice
