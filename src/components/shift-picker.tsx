import { useState } from 'react'
import type { ShiftOverride } from '@/lib/alarms'

type Props = {
  shifts: ShiftOverride[]
  saving: boolean
  onChange: (shifts: ShiftOverride[]) => void
}

/** Días concretos en los que las alarmas suenan a otra hora. El ciclo no cambia. */
export function ShiftPicker({ shifts, saving, onChange }: Props) {
  const [date, setDate] = useState('')
  const [hour, setHour] = useState('06:00')

  const add = () => {
    if (!date || !hour) return
    const next = shifts.filter((s) => s.date !== date)
    next.push({ date, hour })
    onChange(next.sort((a, b) => a.date.localeCompare(b.date)))
    setDate('')
  }

  return (
    <section className="shift-picker">
      <h3>Cambios de turno</h3>
      <p>En estas fechas la alarma normal se pausa y suena a la hora indicada.</p>
      <div className="shift-picker-row">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Fecha del cambio de turno" />
        <input type="time" value={hour} onChange={(e) => setHour(e.target.value)} aria-label="Hora del cambio de turno" />
        <button type="button" onClick={add} disabled={saving || !date || !hour}>Añadir turno</button>
      </div>
      <ul>
        {shifts.map((s) => (
          <li key={s.date} className="shift-picker-row">
            <span>{s.date.split('-').reverse().join('/')} → {s.hour}</span>
            <button type="button" disabled={saving} onClick={() => onChange(shifts.filter((x) => x.date !== s.date))}>Quitar</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
