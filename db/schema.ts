import { pgTable, text, jsonb } from 'drizzle-orm/pg-core'
import type { Alarm } from '../src/lib/alarms'
export const schedules = pgTable('schedules', {
  owner: text('owner').primaryKey(),
  alarms: jsonb('alarms').$type<Alarm[]>().notNull(),
  vacations: jsonb('vacations').$type<string[]>().notNull().default([]),
  shifts: jsonb('shifts').$type<{ date: string; hour: string }[]>().notNull().default([]),
  marks: jsonb('marks').$type<string[]>().notNull().default([]),
  weekly: jsonb('weekly').$type<{ id: string; name: string; time: string; weekdays: number[]; enabled: boolean }[]>().notNull().default([]),
})
