import type { Appointment } from '../../../../api/services/types.ts'
import type { AppointmentsTab } from './enums.ts'

export type AppointmentsPageProps = Record<string, never>

export type AppointmentsSearch = {
	page?: number
	aba?: AppointmentsTab
}

/** Agendamentos de um mesmo dia, para a lista vir separada por data. */
export type AppointmentDayGroup = {
	date: string
	appointments: Appointment[]
}
