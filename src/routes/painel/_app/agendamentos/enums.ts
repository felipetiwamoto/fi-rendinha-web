import { AppointmentStatus } from '../../../../domain/appointment-status/enums.ts'

/** As abas agrupam os status pelo que a loja precisa fazer. */
export const AppointmentsTab = {
	PENDING: 'pendentes',
	CONFIRMED: 'confirmados',
	CLOSED: 'encerrados',
	ALL: 'todos',
} as const

export type AppointmentsTab = (typeof AppointmentsTab)[keyof typeof AppointmentsTab]

export const APPOINTMENTS_TAB_LABELS: Record<AppointmentsTab, string> = {
	[AppointmentsTab.PENDING]: 'Pendentes',
	[AppointmentsTab.CONFIRMED]: 'Confirmados',
	[AppointmentsTab.CLOSED]: 'Encerrados',
	[AppointmentsTab.ALL]: 'Todos',
}

/** Status de cada aba; "todos" não filtra. */
export const APPOINTMENTS_TAB_STATUSES: Record<Exclude<AppointmentsTab, 'todos'>, AppointmentStatus[]> = {
	[AppointmentsTab.PENDING]: [AppointmentStatus.AWAITING_APPROVAL],
	[AppointmentsTab.CONFIRMED]: [AppointmentStatus.CONFIRMED],
	[AppointmentsTab.CLOSED]: [
		AppointmentStatus.COMPLETED,
		AppointmentStatus.NO_SHOW,
		AppointmentStatus.REFUSED,
		AppointmentStatus.CANCELED_BY_CUSTOMER,
		AppointmentStatus.CANCELED_BY_STORE,
	],
}
