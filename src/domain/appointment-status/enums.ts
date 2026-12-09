/** Fluxo próprio, independente dos pedidos de produtos. */
export const AppointmentStatus = {
	AWAITING_APPROVAL: 'AWAITING_APPROVAL',
	CONFIRMED: 'CONFIRMED',
	REFUSED: 'REFUSED',
	CANCELED_BY_CUSTOMER: 'CANCELED_BY_CUSTOMER',
	CANCELED_BY_STORE: 'CANCELED_BY_STORE',
	COMPLETED: 'COMPLETED',
	NO_SHOW: 'NO_SHOW',
} as const

export type AppointmentStatus = (typeof AppointmentStatus)[keyof typeof AppointmentStatus]

export const AppointmentAction = {
	ACCEPT: 'ACCEPT',
	REFUSE: 'REFUSE',
	COMPLETE: 'COMPLETE',
	MARK_NO_SHOW: 'MARK_NO_SHOW',
	CANCEL_BY_STORE: 'CANCEL_BY_STORE',
	CANCEL_BY_CUSTOMER: 'CANCEL_BY_CUSTOMER',
} as const

export type AppointmentAction = (typeof AppointmentAction)[keyof typeof AppointmentAction]
