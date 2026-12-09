import type { WeeklySchedule } from '../opening-hours/types.ts'

/** Período já ocupado num dia, em minutos desde a meia-noite (fuso da loja). */
export type BusyRange = {
	startMinute: number
	endMinute: number
}

export type AvailableSlotsInput = {
	schedule: WeeklySchedule
	/** "YYYY-MM-DD" no fuso da loja. */
	date: string
	durationMinutes: number
	/** De quanto em quanto tempo um horário é oferecido. */
	stepMinutes: number
	/** Quantos atendimentos a loja faz ao mesmo tempo. */
	capacity: number
	busy: BusyRange[]
	/** Minuto atual no fuso da loja quando date é hoje; horários que já passaram não são oferecidos. */
	nowMinute?: number
}
