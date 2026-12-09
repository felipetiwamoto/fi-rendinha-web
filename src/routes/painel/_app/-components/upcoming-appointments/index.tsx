import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { formatDurationMinutes, formatShortDate } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { UpcomingAppointmentsComponentProps } from './types.ts'

const block = 'upcoming_appointments_component'

/** Os próximos horários marcados, com a hora em destaque. */
export const UpcomingAppointmentsComponent = ({
	appointments,
	today,
}: UpcomingAppointmentsComponentProps): JSX.Element => {
	return (
		<CardComponent className={block} padding="sm">
			<CardComponent.Header size="sm" title="Próximos agendamentos" />
			{appointments.length === 0 && <p className={`${block}__empty`}>Nenhum horário marcado por enquanto.</p>}
			{appointments.map((appointment) => (
				<div key={appointment.id} className={`${block}__item`}>
					<span className={`${block}__time`}>
						{appointment.date !== today && (
							<span className={`${block}__date`}>{formatShortDate(appointment.date)}</span>
						)}
						{appointment.startTime}
					</span>
					<div className={`${block}__content`}>
						<span className={`${block}__service`}>{appointment.service.name}</span>
						<span className={`${block}__meta`}>
							{appointment.customer.name}, {formatDurationMinutes(appointment.service.durationMinutes)}
						</span>
					</div>
				</div>
			))}
			<Link className={`${block}__link`} to="/painel/agendamentos">
				Ver agenda
			</Link>
		</CardComponent>
	)
}
