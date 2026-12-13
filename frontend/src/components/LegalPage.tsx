import { type ReactNode, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ASSOCIATION, LEGAL_UPDATED } from '../config/site'

const LINKS = [
  { to: '/aviso-legal', label: 'Aviso legal' },
  { to: '/privacidad', label: 'Privacidad' },
  { to: '/cookies', label: 'Cookies' },
  { to: '/terminos', label: 'Términos y condiciones' },
  { to: '/estatutos', label: 'Estatutos' },
]

export function LegalLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Información legal" className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        {LINKS.map(({ to, label }) => (
          <li key={to}>
            <Link to={to} className="hover:text-gold-400">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function AssociationData() {
  const rows = [
    ['Denominación', ASSOCIATION.legalName],
    ['NIF', ASSOCIATION.taxId],
    ['N.º de registro', ASSOCIATION.registry],
    ['Domicilio', ASSOCIATION.address],
    ['Correo', ASSOCIATION.email],
  ]
  return (
    <ul>
      {rows.map(([label, value]) => (
        <li key={label}>
          <strong>{label}:</strong> {value || 'pendiente de completar'}
        </li>
      ))}
    </ul>
  )
}

export function Section({
  id,
  title,
  children,
}: {
  id?: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [])

  return (
    <article className="mx-auto max-w-3xl px-6 py-32">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold-400">
        Información legal
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-sm text-white/50">Última actualización: {LEGAL_UPDATED}</p>
      <div className="event-content legal-content mt-10">{children}</div>
    </article>
  )
}

export default LegalPage
