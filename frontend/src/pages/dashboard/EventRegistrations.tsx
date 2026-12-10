import { isAxiosError } from 'axios'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  CircleAlert,
  FileSpreadsheet,
  FileText,
  Loader2,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CapacityBar from '../../components/CapacityBar'
import api from '../../lib/api'
import type {
  EventRegistrationEntry,
  FormAnswer,
  FormField,
  RegistrationSummary,
} from '../../types/event'

type RegistrationsResponse = {
  event: { id: string; title: string; place: string; date: string }
  registration: RegistrationSummary | null
  fields: FormField[]
  registrations: EventRegistrationEntry[]
}

type ExportFormat = 'csv' | 'xlsx'

const REFRESH_INTERVAL = 20000

const DATE_LABEL = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

function getErrorMessage(err: unknown, fallback: string) {
  return isAxiosError<{ error?: string }>(err) ? err.response?.data.error ?? fallback : fallback
}

function formatAnswer(answer: FormAnswer | undefined) {
  if (answer === undefined) return '—'
  return Array.isArray(answer) ? answer.join(', ') : String(answer)
}

function toFileName(title: string) {
  return (
    title
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'evento'
  )
}

function EventRegistrations() {
  const { id } = useParams<{ id: string }>()

  const [data, setData] = useState<RegistrationsResponse | null>(null)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [exporting, setExporting] = useState<ExportFormat | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await api.get<RegistrationsResponse>(`/events/${id}/registrations`)
      setData(res.data)
      setLoadError('')
    } catch (err) {
      setLoadError(getErrorMessage(err, 'No se han podido cargar los inscritos.'))
    }
  }, [id])

  useEffect(() => {
    load()
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') load()
    }, REFRESH_INTERVAL)
    return () => clearInterval(interval)
  }, [load])

  async function handleExport(format: ExportFormat) {
    if (!data) return
    setExporting(format)
    setActionError('')
    try {
      const res = await api.get<Blob>(`/events/${id}/registrations/export`, {
        params: { format },
        responseType: 'blob',
      })
      const url = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `inscritos-${toFileName(data.event.title)}.${format}`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setActionError('No se ha podido exportar. Inténtalo de nuevo.')
    } finally {
      setExporting(null)
    }
  }

  async function handleDelete(registrationId: string) {
    setDeleting(true)
    setActionError('')
    try {
      await api.delete(`/events/${id}/registrations/${registrationId}`)
      await load()
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se ha podido eliminar la inscripción.'))
    } finally {
      setDeleting(false)
      setConfirmDeleteId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Link
          to="/dashboard/eventos"
          className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"
        >
          <ArrowLeft size={16} />
          Volver a eventos
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Inscritos</h1>
        {data && <p className="mt-2 text-white/60">{data.event.title}</p>}
      </motion.div>

      {!data && !loadError && (
        <div className="mt-16 flex justify-center">
          <Loader2 className="animate-spin text-gold-400" size={28} />
        </div>
      )}

      {(loadError || actionError) && (
        <p role="alert" className="mt-6 flex items-center gap-2 text-sm text-red-400">
          <CircleAlert size={14} />
          {loadError || actionError}
        </p>
      )}

      {data && (
        <>
          {data.registration && (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
              <CapacityBar
                registered={data.registration.registered}
                capacity={data.registration.capacity}
              />
              <p className="mt-3 text-xs text-white/50">
                {data.registration.membersOnly ? 'Solo socios' : 'Abierto a todo el mundo'}
                {data.registration.status === 'closed' && ' · Plazo terminado'}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {(['xlsx', 'csv'] as const).map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => handleExport(format)}
                disabled={exporting !== null || data.registrations.length === 0}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 hover:bg-white/5 disabled:opacity-50"
              >
                {exporting === format ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : format === 'xlsx' ? (
                  <FileSpreadsheet size={15} />
                ) : (
                  <FileText size={15} />
                )}
                {format === 'xlsx' ? 'Exportar a Excel' : 'Exportar a CSV'}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-white/40">
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Correo</th>
                  {data.fields.map((field) => (
                    <th key={field.id} className="min-w-[140px] px-4 py-3 font-medium">
                      {field.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.registrations.map((registration) => (
                  <tr key={registration.id} className="bg-white/[0.02] align-top">
                    <td className="px-4 py-3 font-medium text-white">
                      {registration.name}
                      {registration.hasAccount && (
                        <span className="ml-2 rounded-full bg-gold-400/15 px-2 py-0.5 text-xs font-normal text-gold-400">
                          Con cuenta
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-white/60">{registration.email}</td>
                    {data.fields.map((field) => (
                      <td
                        key={field.id}
                        className="max-w-xs whitespace-pre-wrap break-words px-4 py-3 text-white/60"
                      >
                        {formatAnswer(registration.answers[field.id])}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-4 py-3 text-white/60">
                      {DATE_LABEL.format(new Date(registration.createdAt))}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {confirmDeleteId === registration.id ? (
                          <>
                            <span className="text-xs text-white/50">¿Eliminar?</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deleting}
                              className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                              aria-label="Cancelar"
                            >
                              <X size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(registration.id)}
                              disabled={deleting}
                              className="rounded-lg p-1.5 text-red-300 hover:bg-red-400/10"
                              aria-label="Confirmar eliminar"
                            >
                              {deleting ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Check size={16} />
                              )}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(registration.id)}
                            className="rounded-lg p-1.5 text-white/50 hover:bg-red-400/10 hover:text-red-300"
                            aria-label={`Eliminar la inscripción de ${registration.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {data.registrations.length === 0 && (
                  <tr>
                    <td
                      colSpan={data.fields.length + 4}
                      className="px-4 py-8 text-center text-white/40"
                    >
                      Todavía no hay nadie inscrito.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default EventRegistrations
