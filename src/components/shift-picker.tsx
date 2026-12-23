import { useState } from 'react'
import type { ShiftOverride } from '@/lib/alarms'

type Props = {
  date: string
  shifts: ShiftOverride[]
  saving: boolean
  onChange: (shifts: ShiftOverride[]) => Promise<boolean>
}

/** Cambios de turno de la fecha tocada en el calendario. */
export function ShiftPicker({ date, shifts, saving, onChange }: Props) {
  const [hour, setHour] = useState('06:00')
  const own = shifts.filter((s) => s.date === date)

  return (
    <section className="shift-picker">
      <h3>Cambios de turno</h3>
      <p>Con una alarma de turno, la del ciclo queda en pausa este día.</p>
      <div className="shift-picker-row">
        <input type="time" value={hour} onChange={(e) => setHour(e.target.value)} aria-label="Hora de la alarma de turno" />
        <button
          type="button"
          disabled={saving || !hour || own.some((s) => s.hour === hour)}
          onClick={() => void onChange([...shifts, { date, hour }])}
        >
          Añadir alarma
        </button>
      </div>
      <div className="shift-picker-row">
        {own.map((s) => (
          <button
            key={s.hour}
            type="button"
            disabled={saving}
            aria-label={`Quitar la alarma de las ${s.hour}`}
            onClick={() => void onChange(shifts.filter((x) => x !== s))}
          >
            {s.hour} ✕
          </button>
        ))}
      </div>
    </section>
  )
}
