import { describe, expect, it } from 'vitest'
import { withShiftDay } from './alarms'

const shifts = [
  { date: '2026-12-22', hour: '08:30' },
  { date: '2026-12-24', hour: '08:30' },
]

describe('withShiftDay', () => {
  it('cambia una fecha sin alterar las demás', () => {
    expect(withShiftDay(shifts, { date: '2026-12-24', hours: ['11:15'] })).toEqual([
      { date: '2026-12-22', hour: '08:30' },
      { date: '2026-12-24', hour: '11:15' },
    ])
  })

  it('sin horas, la fecha vuelve al ciclo normal', () => {
    expect(withShiftDay(shifts, { date: '2026-12-24', hours: [] })).toEqual([shifts[0]])
  })

  it('no duplica horas en una misma fecha', () => {
    expect(withShiftDay([], { date: '2026-12-24', hours: ['09:00', '09:00'] })).toHaveLength(1)
  })
})
