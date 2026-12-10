import { ArrowDown, ArrowUp, Lock, Plus, Trash2, X } from 'lucide-react'
import type { FieldType, FormField } from '../../types/event'

export type RegistrationFormDraft = {
  enabled: boolean
  membersOnly: boolean
  capacity: string
  fields: FormField[]
}

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  short_text: 'Respuesta corta',
  long_text: 'Párrafo',
  number: 'Número',
  date: 'Fecha',
  single_choice: 'Opción única',
  multiple_choice: 'Casillas (varias opciones)',
  dropdown: 'Desplegable',
}

const MAX_FIELDS = 30
const MAX_OPTIONS = 30

const inputClass =
  'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-gold-400 focus:outline-none disabled:opacity-60'
const iconButtonClass =
  'rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-30'

function hasOptions(type: FieldType) {
  return type === 'single_choice' || type === 'multiple_choice' || type === 'dropdown'
}

function FieldEditor({
  field,
  index,
  total,
  onChange,
  onMove,
  onRemove,
}: {
  field: FormField
  index: number
  total: number
  onChange: (field: FormField) => void
  onMove: (offset: number) => void
  onRemove: () => void
}) {
  function handleTypeChange(type: FieldType) {
    const options = hasOptions(type) ? (field.options.length ? field.options : ['']) : []
    onChange({ ...field, type, options })
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-white/40">
          Campo {index + 1}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className={iconButtonClass}
            aria-label={`Subir campo ${index + 1}`}
          >
            <ArrowUp size={15} />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className={iconButtonClass}
            aria-label={`Bajar campo ${index + 1}`}
          >
            <ArrowDown size={15} />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className={iconButtonClass}
            aria-label={`Eliminar campo ${index + 1}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_210px]">
        <input
          value={field.label}
          maxLength={200}
          onChange={(event) => onChange({ ...field, label: event.target.value })}
          placeholder="Escribe la pregunta"
          aria-label={`Pregunta del campo ${index + 1}`}
          className={inputClass}
        />
        <select
          value={field.type}
          onChange={(event) => handleTypeChange(event.target.value as FieldType)}
          aria-label={`Tipo del campo ${index + 1}`}
          className={`${inputClass} [color-scheme:dark]`}
        >
          {Object.entries(FIELD_TYPE_LABELS).map(([type, label]) => (
            <option key={type} value={type}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <input
        value={field.help}
        maxLength={300}
        onChange={(event) => onChange({ ...field, help: event.target.value })}
        placeholder="Texto de ayuda (opcional)"
        aria-label={`Ayuda del campo ${index + 1}`}
        className={`${inputClass} mt-3`}
      />

      {hasOptions(field.type) && (
        <div className="mt-3 space-y-2">
          {field.options.map((option, optionIndex) => (
            <div key={optionIndex} className="flex items-center gap-2">
              <input
                value={option}
                maxLength={200}
                onChange={(event) =>
                  onChange({
                    ...field,
                    options: field.options.map((current, i) =>
                      i === optionIndex ? event.target.value : current,
                    ),
                  })
                }
                placeholder={`Opción ${optionIndex + 1}`}
                aria-label={`Opción ${optionIndex + 1} del campo ${index + 1}`}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...field,
                    options: field.options.filter((_, i) => i !== optionIndex),
                  })
                }
                disabled={field.options.length === 1}
                className={iconButtonClass}
                aria-label={`Quitar opción ${optionIndex + 1} del campo ${index + 1}`}
              >
                <X size={15} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onChange({ ...field, options: [...field.options, ''] })}
            disabled={field.options.length >= MAX_OPTIONS}
            className="inline-flex items-center gap-1 text-sm text-gold-400 hover:underline disabled:opacity-50"
          >
            <Plus size={14} />
            Añadir opción
          </button>
        </div>
      )}

      <label className="mt-3 inline-flex items-center gap-2 text-sm text-white/70">
        <input
          type="checkbox"
          checked={field.required}
          onChange={(event) => onChange({ ...field, required: event.target.checked })}
          className="h-4 w-4 accent-gold-400"
        />
        Obligatorio
      </label>
    </div>
  )
}

function RegistrationFormBuilder({
  value,
  locked,
  onChange,
}: {
  value: RegistrationFormDraft
  locked: boolean
  onChange: (value: RegistrationFormDraft) => void
}) {
  const { enabled, membersOnly, capacity, fields } = value

  function moveField(index: number, offset: number) {
    const next = [...fields]
    const [field] = next.splice(index, 1)
    next.splice(index + offset, 0, field)
    onChange({ ...value, fields: next })
  }

  function addField() {
    onChange({
      ...value,
      fields: [
        ...fields,
        {
          id: crypto.randomUUID(),
          type: 'short_text',
          label: '',
          help: '',
          required: false,
          options: [],
        },
      ],
    })
  }

  return (
    <fieldset
      disabled={locked}
      className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <h2 className="font-medium text-white">Formulario de inscripción</h2>
          <p className="text-xs text-white/40">
            Muestra un botón para inscribirse en la publicación del evento.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Formulario de inscripción"
          onClick={() => onChange({ ...value, enabled: !enabled })}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
            enabled ? 'bg-gold-400' : 'bg-white/15'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-gold-400/10 px-3 py-2 text-xs text-gold-400">
        <Lock size={13} className="mt-0.5 shrink-0" />
        {locked
          ? 'El evento ya se ha publicado, así que el formulario no se puede modificar.'
          : 'Al publicar el evento, el formulario quedará bloqueado para siempre, aunque después lo ocultes.'}
      </p>

      {enabled && (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="registration-capacity"
                className="mb-1.5 block text-sm font-medium text-white/80"
              >
                Aforo máximo
              </label>
              <input
                id="registration-capacity"
                type="number"
                min={1}
                max={100000}
                step={1}
                value={capacity}
                onChange={(event) => onChange({ ...value, capacity: event.target.value })}
                placeholder="Ej. 50"
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="registration-audience"
                className="mb-1.5 block text-sm font-medium text-white/80"
              >
                Quién puede inscribirse
              </label>
              <select
                id="registration-audience"
                value={membersOnly ? 'members' : 'everyone'}
                onChange={(event) =>
                  onChange({ ...value, membersOnly: event.target.value === 'members' })
                }
                className={`${inputClass} [color-scheme:dark]`}
              >
                <option value="everyone">Todo el mundo, sin cuenta</option>
                <option value="members">Solo socios con cuenta en la web</option>
              </select>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-white/80">Campos</h3>
            <p className="text-xs text-white/40">
              El nombre y el correo se piden siempre. Añade aquí el resto de preguntas.
            </p>
            <p className="mt-1 text-xs text-white/40">
              Pide solo los datos imprescindibles. Evita los de salud, alergias, religión,
              ideología u orientación sexual: la ley los protege de forma especial.
            </p>
            <div className="mt-3 space-y-3">
              {fields.map((field, index) => (
                <FieldEditor
                  key={field.id}
                  field={field}
                  index={index}
                  total={fields.length}
                  onChange={(next) =>
                    onChange({
                      ...value,
                      fields: fields.map((current) => (current.id === field.id ? next : current)),
                    })
                  }
                  onMove={(offset) => moveField(index, offset)}
                  onRemove={() =>
                    onChange({
                      ...value,
                      fields: fields.filter((current) => current.id !== field.id),
                    })
                  }
                />
              ))}
            </div>
            {!locked && (
              <button
                type="button"
                onClick={addField}
                disabled={fields.length >= MAX_FIELDS}
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 hover:bg-white/5 disabled:opacity-50"
              >
                <Plus size={15} />
                Añadir campo
              </button>
            )}
          </div>
        </div>
      )}
    </fieldset>
  )
}

export default RegistrationFormBuilder
