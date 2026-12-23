import { useState } from 'react'
import { cycle, dateKey, type Alarm } from '@/lib/alarms'

const PRESETS = [[4, 2], [5, 2], [6, 2], [2, 2], [7, 7]] as const

/** Crea un plan de ciclo en un paso. Solo toca el sistema de ciclos. */
export function QuickCycle({ saving, onCreate }: { saving: boolean; onCreate: (a: Alarm) => Promise<boolean> }) {
  const [time, setTime] = useState('07:00')
  const [start, setStart] = useState(() => dateKey(new Date()))
  return (
    <section className="extra-panel">
      <h3>Ciclos rápidos</h3>
      <p>Elige la hora y el primer día de trabajo, y toca un ciclo (trabajo × descanso).</p>
      <div className="extra-row">
        <input type="time" value={time} aria-label="Hora del ciclo" onChange={(e) => setTime(e.target.value)} />
        <input type="date" value={start} aria-label="Primer día de trabajo" onChange={(e) => setStart(e.target.value)} />
      </div>
      <div className="extra-row">
        {PRESETS.map(([work, rest]) => (
          <button key={`${work}x${rest}`} type="button" disabled={saving || !time || !start}
            onClick={() => void onCreate({ id: crypto.randomUUID(), name: `Ciclo ${work}x${rest}`, start, enabled: true, tone: 'Sirena', days: cycle(work, rest, time) })}>
            {work}×{rest}
          </button>
        ))}
      </div>
    </section>
  )
}
