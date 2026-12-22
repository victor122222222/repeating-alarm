import { useState } from 'react'
import type { ShiftOverride } from '../lib/alarms-store'

type Props = {
  shifts: ShiftOverride[]
  onChange: (shifts: ShiftOverride[]) => void
}

/**
 * Panel para configurar cambios de turno: días concretos en los que la alarma normal
 * se pausa y suena a otra hora distinta. El ciclo general no se ve afectado.
 */
export function ShiftPicker({ shifts, onChange }: Props) {
  const [date, setDate] = useState('')
  const [hour, setHour] = useState('06:00')

  const add = () => {
    if (!date || !hour) return
    const next = shifts.filter((s) => s.date !== date)
    next.push({ date, hour })
    next.sort((a, b) => a.date.localeCompare(b.date))
    onChange(next)
    setDate('')
  }

  const remove = (d: string) => {
    onChange(shifts.filter((s) => s.date !== d))
  }

  return (
    <section className="shift-picker">
      <h3>Cambios de turno</h3>
      <p>
        En estas fechas la alarma normal se pausa y suena a la hora indicada.
        El ciclo general continúa sin afectarse.
      </p>

      <div className="shift-picker-form">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Fecha del cambio de turno"
        />
        <input
          type="time"
          value={hour}
          onChange={(e) => setHour(e.target.value)}
          aria-label="Hora del cambio de turno"
        />
        <button type="button" onClick={add} disabled={!date}>
          Añadir turno
        </button>
      </div>

      {shifts.length > 0 && (
        <ul className="shift-picker-list">
          {shifts.map((s) => (
            <li key={s.date}>
              <span>
                {s.date} → {s.hour}
              </span>
              <button type="button" onClick={() => remove(s.date)}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
