import { Button, Group } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { customerAppointmentsApi } from '../../../../api/services/index.ts'
import { isServicesFeatureEnabled } from '../../../../api/stores/index.ts'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { StatusActionsComponent } from '../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { StatusHistoryComponent } from '../../../../components/ui/status-history/index.tsx'
import { WhatsappButtonComponent } from '../../../../components/ui/whatsapp-button/index.tsx'
import {
	getAppointmentActionPresentation,
	getAppointmentActions,
	getAppointmentStatusPresentation,
} from '../../../../domain/appointment-status/index.ts'
import { formatMoney } from '../../../../domain/money/index.ts'
import { Viewer } from '../../../../domain/order-status/enums.ts'
import { buildCustomerToStoreMessage } from '../../../../domain/whatsapp/index.ts'
import { formatDurationMinutes, formatLongDate } from '../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import './styles.css'
import type { CustomerAppointmentPageProps } from './types.ts'

const block = 'customer_appointment_page'

const REFRESH_INTERVAL_MS = 30_000

const CustomerAppointmentPage = (_props: CustomerAppointmentPageProps): JSX.Element => {
	const { appointmentId } = Route.useParams()
	const queryClient = useQueryClient()

	const appointment = useQuery({
		queryKey: queryKeys.customerAppointment(appointmentId),
		queryFn: () => customerAppointmentsApi.get(appointmentId),
		refetchInterval: REFRESH_INTERVAL_MS,
	})

	const cancel = async (): Promise<void> => {
		await customerAppointmentsApi.cancel(appointmentId)
		await queryClient.invalidateQueries({ queryKey: queryKeys.customerAppointments })
		showSuccessNotification('Agendamento cancelado. O horário ficou livre para outra pessoa.')
	}

	const data = appointment.data

	return (
		<div className={block}>
			<Button
				renderRoot={(props) => <Link {...props} to="/conta/agendamentos" />}
				variant="subtle"
				size="compact-sm"
				mb="md"
			>
				Todos os agendamentos
			</Button>
			<QueryStateComponent
				isLoading={appointment.isLoading}
				error={appointment.error}
				isEmpty={false}
				emptyTitle=""
				onRetry={() => void appointment.refetch()}
			>
				{data && (
					<div className={`${block}__layout`}>
						<section className={`${block}__head`}>
							<h1 className={`${block}__title`}>{data.service.name}</h1>
							<p className={`${block}__when`}>
								{formatLongDate(data.date)}, das{' '}
								<span className="num">
									{data.startTime} às {data.endTime}
								</span>
							</p>
							<p className={`${block}__store`}>
								<Link to="/loja/cardapio/$slug" params={{ slug: data.storeSlug }}>
									{data.storeName}
								</Link>
								, agendamento <span className="num">{data.number}</span>
							</p>
							<StatusBadgeComponent {...getAppointmentStatusPresentation(data.status, Viewer.CUSTOMER)} />
							<Group gap="xs">
								{/* a mensagem padrão fala em "pedido"; o número do agendamento cumpre o mesmo papel */}
								<WhatsappButtonComponent
									phone={data.storePhone}
									message={buildCustomerToStoreMessage({
										customerName: data.customer.name,
										orderNumber: data.number,
									})}
									label="Falar com a loja"
									size="sm"
								/>
								<StatusActionsComponent
									actions={getAppointmentActions(data.status, Viewer.CUSTOMER).map((action) => ({
										key: action,
										...getAppointmentActionPresentation(action),
									}))}
									confirmText="A loja ainda não confirmou, então dá para cancelar. O horário fica livre para outra pessoa e não dá para desfazer."
									onAct={cancel}
								/>
							</Group>
						</section>

						<dl className={`${block}__facts`}>
							<div>
								<dt className={`${block}__label`}>Duração</dt>
								<dd>{formatDurationMinutes(data.service.durationMinutes)}</dd>
							</div>
							<div>
								<dt className={`${block}__label`}>Valor</dt>
								<dd className="num">{formatMoney(data.service.priceCents)}</dd>
							</div>
						</dl>

						<section className={`${block}__section`}>
							<h2 className={`${block}__subtitle`}>Histórico</h2>
							<StatusHistoryComponent
								events={data.history.map((event) => ({
									label: getAppointmentStatusPresentation(event.status, Viewer.CUSTOMER).label,
									actorName: event.actorName,
									createdAt: event.createdAt,
								}))}
							/>
						</section>
					</div>
				)}
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/conta/agendamentos/$appointmentId/')({
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: CustomerAppointmentPage,
})
