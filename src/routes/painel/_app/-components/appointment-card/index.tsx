import type { JSX } from 'react'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { StatusActionsComponent } from '../../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { WhatsappButtonComponent } from '../../../../../components/ui/whatsapp-button/index.tsx'
import type { AppointmentAction } from '../../../../../domain/appointment-status/enums.ts'
import {
	getAppointmentActionPresentation,
	getAppointmentActions,
	getAppointmentStatusPresentation,
} from '../../../../../domain/appointment-status/index.ts'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { Viewer } from '../../../../../domain/order-status/enums.ts'
import { buildStoreToCustomerMessage } from '../../../../../domain/whatsapp/index.ts'
import { formatDurationMinutes } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { AppointmentCardComponentProps } from './types.ts'

const block = 'appointment_card_component'

/** Um horário marcado: a hora em destaque, o serviço, quem vem e o que a loja pode fazer agora. */
export const AppointmentCardComponent = ({ appointment, onAct }: AppointmentCardComponentProps): JSX.Element => {
	const status = getAppointmentStatusPresentation(appointment.status, Viewer.STORE)
	const actions = getAppointmentActions(appointment.status, Viewer.STORE).map((action) => ({
		key: action,
		...getAppointmentActionPresentation(action),
	}))

	return (
		<CardComponent as="article" padding="none" className={block}>
			<div className={`${block}__time`}>
				<span className={`${block}__start`}>{appointment.startTime}</span>
				<span className={`${block}__end`}>até {appointment.endTime}</span>
			</div>
			<div className={`${block}__content`}>
				<div className={`${block}__heading`}>
					<h3 className={`${block}__title`}>{appointment.service.name}</h3>
					<StatusBadgeComponent label={status.label} tone={status.tone} />
				</div>
				<p className={`${block}__meta`}>
					{appointment.customer.name}, {formatDurationMinutes(appointment.service.durationMinutes)},{' '}
					<span className={`${block}__price`}>{formatMoney(appointment.service.priceCents)}</span>
				</p>
			</div>
			<div className={`${block}__actions`}>
				<WhatsappButtonComponent
					iconOnly
					phone={appointment.customer.phone}
					contactName={appointment.customer.name}
					message={buildStoreToCustomerMessage({
						customerName: appointment.customer.name,
						storeName: appointment.storeName,
					})}
				/>
				<StatusActionsComponent
					actions={actions}
					size="md"
					confirmText={`${appointment.customer.name} vai ver essa mudança no agendamento ${appointment.number}. Não dá para desfazer.`}
					onAct={(action) => onAct(appointment, action as AppointmentAction)}
				/>
			</div>
		</CardComponent>
	)
}
