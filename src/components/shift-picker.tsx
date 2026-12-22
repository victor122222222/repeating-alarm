import { useState } from 'react'
import { shiftsByDate, withShiftDay, type ShiftOverride } from '@/lib/alarms'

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
  // Hora que se está cambiando: solo pertenece a una fecha.
  const [editing, setEditing] = useState<{ date: string; from: string; to: string } | null>(null)
  const byDate = shiftsByDate(shifts)
  // Con la selección activa se ven los días elegidos; si no, todos los guardados.
  const dates = (active ? [...picked] : [...byDate.keys()]).sort()

  const add = (targets: string[], time: string) => {
    const added = targets
      .filter((date) => !byDate.get(date)?.includes(time))
      .map((date) => ({ date, hour: time }))
    if (added.length) void onChange([...shifts, ...added])
  }

  const saveEdit = async () => {
    if (!editing?.to) return
    const { date, from, to } = editing
    if (from !== to) {
      const hours = (byDate.get(date) ?? []).map((h) => (h === from ? to : h))
      if (!(await onChange(withShiftDay(shifts, { date, hours })))) return
    }
    setEditing(null)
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
      {dates.some((date) => byDate.has(date)) && (
        <p>Toca una hora para cambiarla solo en ese día.</p>
      )}
      <ul>
        {dates.map((date) => (
          <li key={date}>
            <strong>{label(date)}</strong>
            <div className="shift-picker-row">
              {(byDate.get(date) ?? []).map((time) =>
                editing?.date === date && editing.from === time ? (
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
                      aria-label={`Nueva hora del ${label(date)}`}
                    />
                    <button type="submit" disabled={saving || !editing.to}>
                      Guardar
                    </button>
                    <button type="button" onClick={() => setEditing(null)}>
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <span key={time} className="shift-time">
                    <button
                      type="button"
                      disabled={saving}
                      aria-label={`Cambiar la alarma de las ${time} del ${label(date)}`}
                      onClick={() => setEditing({ date, from: time, to: time })}
                    >
                      {time}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      aria-label={`Quitar la alarma de las ${time} del ${label(date)}`}
                      onClick={() => {
                        const hours = (byDate.get(date) ?? []).filter((h) => h !== time)
                        void onChange(withShiftDay(shifts, { date, hours }))
                      }}
                    >
                      ✕
                    </button>
                  </span>
                ),
              )}
              <button type="button" disabled={saving || !hour} onClick={() => add([date], hour)}>
                + {hour}
              </button>
              {byDate.has(date) && (
                <button
                  type="button"
                  className="shift-revert"
                  disabled={saving}
                  aria-label={`Quitar el cambio de turno del ${label(date)}`}
                  onClick={() => {
                    if (editing?.date === date) setEditing(null)
                    void onChange(withShiftDay(shifts, { date, hours: [] }))
                  }}
                >
                  Quitar cambio
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
