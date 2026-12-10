import { isAxiosError } from 'axios'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Loader2,
  LogIn,
  MapPin,
  Send,
} from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CapacityBar from '../components/CapacityBar'
import PrivacyNotice from '../components/PrivacyNotice'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import type { FormField, RegistrationSummary } from '../types/event'

type RegistrationForm = {
  event: { id: string; title: string; place: string; date: string }
  registration: RegistrationSummary
  fields: FormField[]
  registered: boolean
}

type Answers = Record<string, string | string[]>

const DATE_LABEL = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const inputClass =
  'w-full rounded-lg border border-white/10 bg-black/30 px-4 py-2.5 text-white placeholder:text-white/30 focus:border-gold-400 focus:outline-none [color-scheme:dark]'

function getErrorMessage(err: unknown, fallback: string) {
  return isAxiosError<{ error?: string }>(err) ? err.response?.data.error ?? fallback : fallback
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FormField
  value: string | string[] | undefined
  onChange: (value: string | string[]) => void
}) {
  const id = `field-${field.id}`
  const text = typeof value === 'string' ? value : ''
  const selected = Array.isArray(value) ? value : []
  const label = (
    <>
      {field.label}
      {field.required && <span className="text-gold-400"> *</span>}
    </>
  )
  const help = field.help && <p className="mb-2 text-xs text-white/50">{field.help}</p>

  if (field.type === 'single_choice' || field.type === 'multiple_choice') {
    const multiple = field.type === 'multiple_choice'
    return (
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-white/80">{label}</legend>
        {help}
        <div className="space-y-2">
          {field.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm text-white/80">
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={id}
                required={!multiple && field.required}
                checked={multiple ? selected.includes(option) : text === option}
                onChange={(event) => {
                  if (!multiple) return onChange(option)
                  onChange(
                    event.target.checked
                      ? [...selected, option]
                      : selected.filter((current) => current !== option),
                  )
                }}
                className="h-4 w-4 shrink-0 accent-gold-400"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  const common = {
    id,
    required: field.required,
    value: text,
    className: inputClass,
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-white/80">
        {label}
      </label>
      {help}
      {field.type === 'long_text' ? (
        <textarea
          {...common}
          rows={4}
          maxLength={3000}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : field.type === 'dropdown' ? (
        <select {...common} onChange={(event) => onChange(event.target.value)}>
          <option value="">Selecciona una opción</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
          step={field.type === 'number' ? 'any' : undefined}
          maxLength={field.type === 'short_text' ? 300 : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  )
}

function EventRegistration() {
  const { id } = useParams<{ id: string }>()
  const { user, loading: authLoading } = useAuth()

  const [form, setForm] = useState<RegistrationForm | null>(null)
  const [loadError, setLoadError] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [answers, setAnswers] = useState<Answers>({})
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [privacyAccepted, setPrivacyAccepted] = useState(false)

  useEffect(() => {
    if (authLoading) return
    let cancelled = false
    api
      .get<RegistrationForm>(`/events/public/${id}/registration`)
      .then((res) => {
        if (!cancelled) setForm(res.data)
      })
      .catch((err) => {
        if (!cancelled) setLoadError(getErrorMessage(err, 'No se ha podido cargar el formulario.'))
      })
    return () => {
      cancelled = true
    }
  }, [id, authLoading])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!form || sending) return

    const missing = form.fields.find(
      (field) =>
        field.type === 'multiple_choice' && field.required && !answers[field.id]?.length,
    )
    if (missing) {
      setError(`El campo «${missing.label}» es obligatorio.`)
      return
    }

    setSending(true)
    setError('')
    try {
      const res = await api.post<{ registration: RegistrationSummary }>(
        `/events/public/${id}/registration`,
        { ...(user ? {} : { name, email }), answers, privacyAccepted },
      )
      setForm({ ...form, registration: res.data.registration })
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(getErrorMessage(err, 'No se ha podido enviar la inscripción. Inténtalo de nuevo.'))
    } finally {
      setSending(false)
    }
  }

  function renderBody(current: RegistrationForm) {
    const { registration, fields } = current

    if (submitted || current.registered) {
      return (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <CheckCircle2 size={32} className="text-gold-400" />
          <p className="text-white">
            {submitted ? 'Tu inscripción se ha registrado.' : 'Ya estás inscrito en este evento.'}
          </p>
          <Link to="/actividades" className="text-sm text-gold-400 hover:underline">
            Volver a Actividades
          </Link>
        </div>
      )
    }

    if (registration.status !== 'open') {
      return (
        <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-white/70">
          {registration.status === 'full'
            ? 'El aforo está completo.'
            : 'El plazo de inscripción ha terminado.'}
        </p>
      )
    }

    if (registration.membersOnly && !user) {
      return (
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="text-white/80">Este evento es solo para socios de ESOLIUPO.</p>
          <Link
            to="/login"
            state={{ from: `/actividades/${id}/inscripcion` }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-neutral-900"
          >
            <LogIn size={16} />
            Iniciar sesión
          </Link>
        </div>
      )
    }

    return (
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {user ? (
          <p className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
            Te inscribes como <span className="text-white">{user.name}</span> ({user.email}).
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="registration-name"
                className="mb-1.5 block text-sm font-medium text-white/80"
              >
                Nombre y apellidos<span className="text-gold-400"> *</span>
              </label>
              <input
                id="registration-name"
                required
                maxLength={120}
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="registration-email"
                className="mb-1.5 block text-sm font-medium text-white/80"
              >
                Correo<span className="text-gold-400"> *</span>
              </label>
              <input
                id="registration-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        )}

        {fields.map((field) => (
          <FieldInput
            key={field.id}
            field={field}
            value={answers[field.id]}
            onChange={(value) => setAnswers((prev) => ({ ...prev, [field.id]: value }))}
          />
        ))}

        <PrivacyNotice
          purpose="gestionar tu inscripción, el aforo y la organización del evento."
          basis="la gestión de la inscripción que solicitas. Se conservan un máximo de 12 meses desde el evento."
          anchor="eventos"
          checked={privacyAccepted}
          onChange={setPrivacyAccepted}
        >
          He leído la información sobre protección de datos y acepto las{' '}
          <a
            href="/terminos#inscripciones"
            target="_blank"
            rel="noopener"
            className="text-gold-400 underline"
          >
            condiciones de inscripción
          </a>
          .
        </PrivacyNotice>

        {error && (
          <p role="alert" className="flex items-center gap-2 text-sm text-red-400">
            <CircleAlert size={14} className="shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-neutral-900 transition-transform hover:scale-[1.02] disabled:opacity-70"
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          Enviar inscripción
        </button>
      </form>
    )
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-2xl px-6 py-32"
    >
      <Link
        to="/actividades"
        className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"
      >
        <ArrowLeft size={16} />
        Volver a Actividades
      </Link>

      {!form && !loadError && (
        <div className="mt-16 flex justify-center">
          <Loader2 className="animate-spin text-gold-400" size={28} />
        </div>
      )}

      {loadError && <p className="mt-10 text-white/60">{loadError}</p>}

      {form && (
        <>
          <p className="mt-6 text-sm font-medium uppercase tracking-[0.2em] text-gold-400">
            Inscripción
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {form.event.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/60">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} />
              {DATE_LABEL.format(new Date(form.event.date))}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={14} />
              {form.event.place}
            </span>
          </div>
          <div className="mt-6">
            <CapacityBar
              registered={form.registration.registered}
              capacity={form.registration.capacity}
            />
          </div>
          {renderBody(form)}
        </>
      )}
    </motion.section>
  )
}

export default EventRegistration
