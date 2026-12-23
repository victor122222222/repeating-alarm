import { useEffect, useState } from 'react'
import { cycle, dateKey, MAX_DAYS, type Alarm } from '@/lib/alarms'

type Shortcut = { work: number; rest: number }
const KEY = 'compas-atajos-ciclo'
const valid = (s: Shortcut) =>
  Number.isInteger(s?.work) && Number.isInteger(s?.rest) && s.work >= 1 && s.rest >= 0 && s.work + s.rest <= MAX_DAYS

/** Atajos de ciclo definidos por el usuario. Solo toca el sistema de ciclos. */
export function QuickCycle({ saving, onCreate }: { saving: boolean; onCreate: (a: Alarm) => Promise<boolean> }) {
  const [time, setTime] = useState('07:00')
  const [start, setStart] = useState(() => dateKey(new Date()))
  const [work, setWork] = useState('')
  const [rest, setRest] = useState('')
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([])

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      if (Array.isArray(stored)) setShortcuts(stored.filter(valid))
    } catch {
      // Sin atajos guardados legibles: se empieza de cero.
    }
  }, [])

  const store = (next: Shortcut[]) => {
    setShortcuts(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Si no se puede guardar, el atajo dura hasta cerrar la app.
    }
  }
  const draft = { work: Number(work), rest: Number(rest) }
  const canAdd =
    work !== '' && rest !== '' && valid(draft) &&
    !shortcuts.some((s) => s.work === draft.work && s.rest === draft.rest)

  return (
    <section className="extra-panel">
      <h3>Ciclos rápidos</h3>
      <p>Crea tus atajos. Después elige hora y primer día, y toca un atajo para crear el plan.</p>
      <div className="extra-row">
        <input type="number" min={1} max={MAX_DAYS} inputMode="numeric" value={work} placeholder="Días de trabajo" aria-label="Días de trabajo" onChange={(e) => setWork(e.target.value)} />
        <input type="number" min={0} max={MAX_DAYS} inputMode="numeric" value={rest} placeholder="Días de descanso" aria-label="Días de descanso" onChange={(e) => setRest(e.target.value)} />
        <button type="button" disabled={!canAdd} onClick={() => { store([...shortcuts, draft]); setWork(''); setRest('') }}>
          Guardar atajo
        </button>
      </div>
      <div className="extra-row">
        <input type="time" value={time} aria-label="Hora del ciclo" onChange={(e) => setTime(e.target.value)} />
        <input type="date" value={start} aria-label="Primer día de trabajo" onChange={(e) => setStart(e.target.value)} />
      </div>
      {shortcuts.map((s) => (
        <div className="extra-row" key={`${s.work}x${s.rest}`}>
          <button type="button" disabled={saving || !time || !start}
            onClick={() => void onCreate({ id: crypto.randomUUID(), name: `Ciclo ${s.work}x${s.rest}`, start, enabled: true, tone: 'Sirena', days: cycle(s.work, s.rest, time) })}>
            Crear {s.work} de trabajo × {s.rest} de descanso
          </button>
          <button type="button" aria-label={`Borrar atajo ${s.work}x${s.rest}`} onClick={() => store(shortcuts.filter((x) => x !== s))}>
            Borrar
          </button>
        </div>
      ))}
    </section>
  )
}
