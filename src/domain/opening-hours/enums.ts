export const OpeningMode = {
	/** Força a loja aberta, ignorando os horários. */
	OPEN: 'OPEN',
	/** Força a loja fechada, ignorando os horários. */
	CLOSED: 'CLOSED',
	/** Aberta ou fechada conforme os intervalos cadastrados. */
	SCHEDULE: 'SCHEDULE',
} as const

export type OpeningMode = (typeof OpeningMode)[keyof typeof OpeningMode]

/** Mesma numeração do Date#getDay: 0 é domingo. */
export const Weekday = {
	SUNDAY: 0,
	MONDAY: 1,
	TUESDAY: 2,
	WEDNESDAY: 3,
	THURSDAY: 4,
	FRIDAY: 5,
	SATURDAY: 6,
} as const

export type Weekday = (typeof Weekday)[keyof typeof Weekday]
