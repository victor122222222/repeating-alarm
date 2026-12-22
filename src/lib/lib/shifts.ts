import type { Schedule, ShiftOverride } from './alarms-store'

/** Turno especial para una fecha YYYY-MM-DD, o null si no hay. */
export function shiftForDate(
  schedule: Schedule,
  date: string,
): ShiftOverride | null {
  return schedule.shifts.find((s) => s.date === date) ?? null
}

/** ¿Ese día está pausado por turno? (la normal no suena, suena el turno) */
export function isShiftDay(schedule: Schedule, date: string): boolean {
  return shiftForDate(schedule, date) !== null
}
