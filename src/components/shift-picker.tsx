import { useState } from 'react'
import { shiftsByDate, type ShiftOverride } from '@/lib/alarms'

type Props = {
  active: boolean
  picked: string[]
  shifts: ShiftOverride[]
  saving: boolean
  onToggle: () => void
  onChange: (shifts: ShiftOverride[]) => Promise<boolean>
}

const label = (date: string) => date.split('-').reverse().join('/')

/** Selección de varios días en el calendario y alarmas propias para cada uno. */
export function ShiftPicker({ active, picked, shifts, saving, onToggle, onChange }: Props) {
  const [hour, setHour] = useState('06:00')
  const byDate = shiftsByDate(shifts)
  // Con la selección activa se ven los días elegidos; si no, todos los guardados.
  const dates = (active ? [...picked] : [...byDate.keys()]).sort()

  const add = (targets: string[], time: string) => {
    const added = targets
      .filter((date) => !byDate.get(date)?.includes(time))
      .map((date) => ({ date, hour: time }))
    if (added.length) void onChange([...shifts, ...added])
  }

  return (
    <section className="shift-picker">
      <h3>Cambios de turno</h3>
      <button type="button" aria-pressed={active} onClick={onToggle}>
        {active ? 'Terminar selección' : 'Seleccionar días en el calendario'}
      </button>
      {active && (
        <>
          <p>Toca los días del calendario. En ellos la alarma normal queda en pausa.</p>
          <div className="shift-picker-row">
            <input type="time" value={hour} onChange={(e) => setHour(e.target.value)} aria-label="Hora de la alarma" />
            <button type="button" disabled={saving || !hour || !picked.length} onClick={() => add(picked, hour)}>
              Añadir a {picked.length} {picked.length === 1 ? 'día' : 'días'}
            </button>
          </div>
        </>
      )}
      <ul>
        {dates.map((date) => (
          <li key={date}>
            <strong>{label(date)}</strong>
            <div className="shift-picker-row">
              {(byDate.get(date) ?? []).map((time) => (
                <button
                  key={time}
                  type="button"
                  disabled={saving}
                  aria-label={`Quitar la alarma de las ${time} del ${label(date)}`}
                  onClick={() => void onChange(shifts.filter((s) => s.date !== date || s.hour !== time))}
                >
                  {time} ✕
                </button>
              ))}
              <button type="button" disabled={saving || !hour} onClick={() => add([date], hour)}>
                + {hour}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
