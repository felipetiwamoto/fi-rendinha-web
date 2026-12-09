import type { Appointment } from '../../../../../api/services/types.ts'

export type UpcomingAppointmentsComponentProps = {
	appointments: Appointment[]
	/** "YYYY-MM-DD" de hoje no fuso da loja: o dia só aparece nos horários de outros dias. */
	today: string
}
