import type { Weekday } from './enums.ts'

export type TimeInterval = {
	/** "HH:MM" */
	start: string
	/** "HH:MM". Menor ou igual ao início: o intervalo termina no dia seguinte (ex.: 22:00 às 02:00). */
	end: string
}

export type WeeklySchedule = Record<Weekday, TimeInterval[]>

export type ZonedMoment = {
	weekday: Weekday
	/** Minutos desde a meia-noite, no fuso informado. */
	minutes: number
}
