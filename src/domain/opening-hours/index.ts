import { OpeningMode, Weekday } from './enums.ts'
import type { TimeInterval, WeeklySchedule, ZonedMoment } from './types.ts'

const MINUTES_PER_DAY = 24 * 60

export const WEEKDAY_ORDER: Weekday[] = [
	Weekday.MONDAY,
	Weekday.TUESDAY,
	Weekday.WEDNESDAY,
	Weekday.THURSDAY,
	Weekday.FRIDAY,
	Weekday.SATURDAY,
	Weekday.SUNDAY,
]

export const WEEKDAY_LABELS: Record<Weekday, string> = {
	[Weekday.SUNDAY]: 'Domingo',
	[Weekday.MONDAY]: 'Segunda-feira',
	[Weekday.TUESDAY]: 'Terça-feira',
	[Weekday.WEDNESDAY]: 'Quarta-feira',
	[Weekday.THURSDAY]: 'Quinta-feira',
	[Weekday.FRIDAY]: 'Sexta-feira',
	[Weekday.SATURDAY]: 'Sábado',
}

const SHORT_WEEKDAYS: Record<string, Weekday> = {
	Sun: Weekday.SUNDAY,
	Mon: Weekday.MONDAY,
	Tue: Weekday.TUESDAY,
	Wed: Weekday.WEDNESDAY,
	Thu: Weekday.THURSDAY,
	Fri: Weekday.FRIDAY,
	Sat: Weekday.SATURDAY,
}

export const createEmptySchedule = (): WeeklySchedule => {
	return { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
}

/** "08:30" → 510 */
export const timeToMinutes = (time: string): number => {
	const [hours, minutes] = time.split(':').map(Number)
	return hours * 60 + minutes
}

/** 510 → "08:30" */
export const minutesToTime = (totalMinutes: number): string => {
	const normalized = ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
	const hours = Math.floor(normalized / 60)
	const minutes = normalized % 60
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export const isOvernight = (interval: TimeInterval): boolean => {
	return timeToMinutes(interval.end) <= timeToMinutes(interval.start)
}

/**
 * Dia da semana e minuto atuais no fuso da loja, não no do navegador:
 * quem abre a página de outro fuso vê a mesma situação que o cliente local.
 */
export const getZonedMoment = (timezone: string, now: Date = new Date()): ZonedMoment => {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: timezone,
		weekday: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23',
	}).formatToParts(now)

	const findPart = (type: Intl.DateTimeFormatPartTypes): string =>
		parts.find((part) => part.type === type)?.value ?? ''

	return {
		weekday: SHORT_WEEKDAYS[findPart('weekday')] ?? Weekday.SUNDAY,
		minutes: Number(findPart('hour')) * 60 + Number(findPart('minute')),
	}
}

const getPreviousWeekday = (weekday: Weekday): Weekday => {
	return ((weekday + 6) % 7) as Weekday
}

/** Considera os intervalos do dia e a parte que sobrou, depois da meia-noite, dos intervalos noturnos da véspera. */
export const isWithinSchedule = (schedule: WeeklySchedule, moment: ZonedMoment): boolean => {
	const todayIntervals = schedule[moment.weekday]
	const yesterdayIntervals = schedule[getPreviousWeekday(moment.weekday)]

	const openToday = todayIntervals.some((interval) => {
		const start = timeToMinutes(interval.start)
		const end = timeToMinutes(interval.end)
		if (isOvernight(interval)) return moment.minutes >= start
		return moment.minutes >= start && moment.minutes < end
	})
	if (openToday) return true

	return yesterdayIntervals.some((interval) => isOvernight(interval) && moment.minutes < timeToMinutes(interval.end))
}

export const isStoreOpen = (
	mode: OpeningMode,
	schedule: WeeklySchedule,
	timezone: string,
	now: Date = new Date(),
): boolean => {
	if (mode === OpeningMode.OPEN) return true
	if (mode === OpeningMode.CLOSED) return false
	return isWithinSchedule(schedule, getZonedMoment(timezone, now))
}

/** Faixas em minutos dentro do dia; um intervalo noturno ocupa até o fim do dia. */
const toDayRange = (interval: TimeInterval): [number, number] => {
	const start = timeToMinutes(interval.start)
	const end = isOvernight(interval) ? MINUTES_PER_DAY : timeToMinutes(interval.end)
	return [start, end]
}

/** Mensagem de erro do dia, ou undefined quando os intervalos estão válidos. */
export const validateDayIntervals = (intervals: TimeInterval[]): string | undefined => {
	if (intervals.some((interval) => !interval.start || !interval.end)) return 'Preencha início e término.'
	if (intervals.some((interval) => interval.start === interval.end)) return 'Início e término não podem ser iguais.'

	const ranges = intervals.map(toDayRange).sort(([startA], [startB]) => startA - startB)
	const hasOverlap = ranges.some(([start], index) => index > 0 && start < ranges[index - 1][1])
	if (hasOverlap) return 'Há intervalos sobrepostos neste dia.'

	return undefined
}

export const hasWeeklyScheduleErrors = (schedule: WeeklySchedule): boolean => {
	return WEEKDAY_ORDER.some((weekday) => validateDayIntervals(schedule[weekday]) !== undefined)
}

/** "08:00 às 12:00 e 14:00 às 18:00", ou "Fechado" num dia sem intervalos. */
export const describeDayIntervals = (intervals: TimeInterval[]): string => {
	if (intervals.length === 0) return 'Fechado'
	const parts = [...intervals]
		.sort((intervalA, intervalB) => timeToMinutes(intervalA.start) - timeToMinutes(intervalB.start))
		.map((interval) => `${interval.start} às ${interval.end}`)
	return parts.join(' e ')
}
