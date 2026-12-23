import { useState } from 'react'
import type { WeeklyAlarm } from '@/lib/weekly'

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const NAMES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
type Props = { items: WeeklyAlarm[]; saving: boolean; onChange: (items: WeeklyAlarm[]) => Promise<boolean> }
const empty = { id: '', name: '', time: '07:00', weekdays: [] as number[] }

export function WeeklyAlarms({ items, saving, onChange }: Props) {
  const [form, setForm] = useState(empty)
  const save = async () => {
    const item = { ...form, id: form.id || crypto.randomUUID(), name: form.name.trim() || 'Alarma', enabled: true }
    const next = form.id ? items.map((x) => (x.id === form.id ? item : x)) : [...items, item]
    if (await onChange(next)) setForm(empty)
  }
  return (
    <section className="extra-panel">
      <h3>Alarmas por días de la semana</h3>
      <div className="extra-row">
        <input value={form.name} maxLength={60} placeholder="Nombre" aria-label="Nombre" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="time" value={form.time} aria-label="Hora" onChange={(e) => setForm({ ...form, time: e.target.value })} />
      </div>
      <div className="extra-row">
        {DAYS.map((d, i) => (
          <button key={d} type="button" aria-label={NAMES[i]} aria-pressed={form.weekdays.includes(i)}
            onClick={() => setForm({ ...form, weekdays: form.weekdays.includes(i) ? form.weekdays.filter((n) => n !== i) : [...form.weekdays, i].sort() })}>
            {d}
          </button>
        ))}
      </div>
      <div className="extra-row">
        <button type="button" disabled={saving || !form.time || !form.weekdays.length} onClick={() => void save()}>
          {form.id ? 'Guardar cambios' : 'Crear alarma'}
        </button>
        {form.id && <button type="button" onClick={() => setForm(empty)}>Cancelar</button>}
      </div>
      {items.map((w) => (
        <div className="extra-row" key={w.id}>
          <input type="checkbox" checked={w.enabled} disabled={saving} aria-label={`Activar ${w.name}`}
            onChange={() => void onChange(items.map((x) => (x.id === w.id ? { ...x, enabled: !x.enabled } : x)))} />
          <span><strong>{w.time}</strong> {w.name} · {w.weekdays.map((n) => DAYS[n]).join(' ')}</span>
          <button type="button" onClick={() => setForm(w)}>Editar</button>
          <button type="button" disabled={saving} onClick={() => void onChange(items.filter((x) => x.id !== w.id))}>Borrar</button>
        </div>
      ))}
    </section>
  )
}
