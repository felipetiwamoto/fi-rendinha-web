import type { Weekday } from '../opening-hours/enums.ts'
import { isOvernight, minutesToTime, timeToMinutes } from '../opening-hours/index.ts'
import type { AvailableSlotsInput, BusyRange } from './types.ts'

/** Dia da semana de uma data "YYYY-MM-DD", sem depender do fuso do navegador. */
export const getWeekdayOfDate = (date: string): Weekday => {
	const [year, month, day] = date.split('-').map(Number)
	return new Date(Date.UTC(year, month - 1, day)).getUTCDay() as Weekday
}

const countOverlaps = (busy: BusyRange[], start: number, end: number): number => {
	return busy.filter((range) => range.startMinute < end && start < range.endMinute).length
}

/**
 * Horários de início livres para um serviço num dia.
 * Um horário só entra se o atendimento inteiro (início + duração) cabe num intervalo da agenda de serviços
 * e se, em todo esse período, a ocupação fica abaixo da capacidade da loja.
 * A API refaz este cálculo dentro da transação que reserva o horário; aqui é só para montar a tela.
 */
export const getAvailableSlots = ({
	schedule,
	date,
	durationMinutes,
	stepMinutes,
	capacity,
	busy,
	nowMinute,
}: AvailableSlotsInput): string[] => {
	const intervals = schedule[getWeekdayOfDate(date)]
	const slots: string[] = []

	for (const interval of intervals) {
		const intervalStart = timeToMinutes(interval.start)
		// agendamentos de serviço não atravessam a meia-noite: um intervalo noturno vale até 23:59
		const intervalEnd = isOvernight(interval) ? 24 * 60 : timeToMinutes(interval.end)

		for (let start = intervalStart; start + durationMinutes <= intervalEnd; start += stepMinutes) {
			if (nowMinute !== undefined && start <= nowMinute) continue
			if (countOverlaps(busy, start, start + durationMinutes) >= capacity) continue
			slots.push(minutesToTime(start))
		}
	}

	return slots
}
