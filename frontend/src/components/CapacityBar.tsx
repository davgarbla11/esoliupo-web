import { Users } from 'lucide-react'

function CapacityBar({ registered, capacity }: { registered: number; capacity: number }) {
  const percent = Math.min(100, Math.round((registered / capacity) * 100))
  const remaining = Math.max(0, capacity - registered)

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 text-white/80">
          <Users size={15} className="text-gold-400" />
          {registered} de {capacity} plazas ocupadas
        </span>
        <span className="text-white/50">
          {remaining === 0
            ? 'Completo'
            : `${remaining} ${remaining === 1 ? 'plaza libre' : 'plazas libres'}`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Aforo ocupado"
        aria-valuenow={registered}
        aria-valuemin={0}
        aria-valuemax={capacity}
        className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full bg-gold-400 transition-[width] duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

export default CapacityBar
