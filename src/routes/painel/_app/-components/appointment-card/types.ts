import type { Appointment } from '../../../../../api/services/types.ts'
import type { AppointmentAction } from '../../../../../domain/appointment-status/enums.ts'

export type AppointmentCardComponentProps = {
	appointment: Appointment
	onAct: (appointment: Appointment, action: AppointmentAction) => Promise<void>
}
