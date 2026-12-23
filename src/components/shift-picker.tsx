import { useState } from 'react'
import { shiftsByDate, withShiftDay, type ShiftOverride } from '@/lib/alarms'

type Props = {
  date: string
  shifts: ShiftOverride[]
  saving: boolean
  onChange: (shifts: ShiftOverride[]) => Promise<boolean>
}

/** Cambio de turno de la fecha elegida en el calendario; no toca las demás. */
export function ShiftPicker({ date, shifts, saving, onChange }: Props) {
  const [hour, setHour] = useState('06:00')
  const [editing, setEditing] = useState<{ from: string; to: string } | null>(null)
  const hours = shiftsByDate(shifts).get(date) ?? []
  const save = (next: string[]) => onChange(withShiftDay(shifts, { date, hours: next }))

  const saveEdit = async () => {
    if (!editing?.to) return
    const { from, to } = editing
    if (from !== to && !(await save(hours.map((h) => (h === from ? to : h))))) return
    setEditing(null)
  }

  return (
    <section className="shift-picker">
      <h4>Cambio de turno</h4>
      <p>
        {hours.length
          ? 'Sustituye al ciclo habitual. Toca una hora para cambiarla.'
          : 'Añade una hora para sustituir el ciclo habitual solo este día.'}
      </p>
      {hours.map((time) =>
        editing?.from === time ? (
          <form
            key={time}
            className="shift-picker-row"
            onSubmit={(e) => {
              e.preventDefault()
              void saveEdit()
            }}
          >
            <input
              type="time"
              required
              autoFocus
              value={editing.to}
              onChange={(e) => setEditing({ ...editing, to: e.target.value })}
              aria-label="Nueva hora"
            />
            <button type="submit" disabled={saving || !editing.to}>
              Guardar
            </button>
            <button type="button" onClick={() => setEditing(null)}>
              Cancelar
            </button>
          </form>
        ) : (
          <div key={time} className="shift-picker-row">
            <span className="shift-time">
              <button
                type="button"
                disabled={saving}
                aria-label={`Cambiar la alarma de las ${time}`}
                onClick={() => setEditing({ from: time, to: time })}
              >
                {time}
              </button>
              <button
                type="button"
                disabled={saving}
                aria-label={`Quitar la alarma de las ${time}`}
                onClick={() => void save(hours.filter((h) => h !== time))}
              >
                ✕
              </button>
            </span>
          </div>
        ),
      )}
      <div className="shift-picker-row">
        <input type="time" value={hour} onChange={(e) => setHour(e.target.value)} aria-label="Hora de la alarma" />
        <button type="button" disabled={saving || !hour || hours.includes(hour)} onClick={() => void save([...hours, hour])}>
          Añadir hora
        </button>
      </div>
      {hours.length > 0 && (
        <button
          type="button"
          className="shift-revert"
          disabled={saving}
          onClick={() => {
            setEditing(null)
            void save([])
          }}
        >
          Quitar cambio de turno
        </button>
      )}
    </section>
  )
}
