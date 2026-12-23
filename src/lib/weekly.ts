// Alarmas independientes por días de la semana. No usan nada del sistema de ciclos.
export type WeeklyAlarm = {
  id: string
  name: string
  time: string
  /** 0 = lunes … 6 = domingo */
  weekdays: number[]
  enabled: boolean
}
const pad = (n: number) => String(n).padStart(2, '0')
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const weekday = (d: Date) => (d.getDay() + 6) % 7

export function weeklyDates(w: WeeklyAlarm, from: Date, vacations: ReadonlySet<string>, days = 60) {
  if (!w.enabled) return []
  const [h, m] = w.time.split(':').map(Number)
  const dates: Date[] = []
  for (let i = 0; i <= days; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, h, m)
    if (d > from && w.weekdays.includes(weekday(d)) && !vacations.has(key(d))) dates.push(d)
  }
  return dates
}

export function isWeeklyAlarm(x: unknown): x is WeeklyAlarm {
  const w = x as Partial<WeeklyAlarm> | null
  return (
    !!w &&
    typeof w.id === 'string' && w.id.length > 0 && w.id.length <= 100 &&
    typeof w.name === 'string' && w.name.length <= 60 &&
    typeof w.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(w.time) &&
    Array.isArray(w.weekdays) && w.weekdays.length > 0 && w.weekdays.length <= 7 &&
    w.weekdays.every((n) => Number.isInteger(n) && n >= 0 && n <= 6) &&
    typeof w.enabled === 'boolean'
  )
}
