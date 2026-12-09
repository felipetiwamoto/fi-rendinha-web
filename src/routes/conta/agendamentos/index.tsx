import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../api/query-keys.ts'
import { customerAppointmentsApi } from '../../../api/services/index.ts'
import { isServicesFeatureEnabled } from '../../../api/stores/index.ts'
import { PageHeaderComponent } from '../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../components/ui/status-badge/index.tsx'
import { getAppointmentStatusPresentation } from '../../../domain/appointment-status/index.ts'
import { Viewer } from '../../../domain/order-status/enums.ts'
import { formatLongDate } from '../../../utils/format/index.ts'
import './styles.css'
import type { CustomerAppointmentsPageProps } from './types.ts'

const block = 'customer_appointments_page'

const REFRESH_INTERVAL_MS = 30_000

const CustomerAppointmentsPage = (_props: CustomerAppointmentsPageProps): JSX.Element => {
	const appointments = useQuery({
		queryKey: queryKeys.customerAppointments,
		queryFn: customerAppointmentsApi.list,
		refetchInterval: REFRESH_INTERVAL_MS,
	})

	const items = appointments.data ?? []

	return (
		<div className={block}>
			<PageHeaderComponent title="Meus agendamentos" description="Os horários mais distantes primeiro." />
			<QueryStateComponent
				isLoading={appointments.isLoading}
				error={appointments.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhum agendamento ainda"
				emptyDescription="Quando pedir um horário numa loja do Rendinha, ele aparece aqui."
				onRetry={() => void appointments.refetch()}
			>
				<ul className={`${block}__list`}>
					{items.map((appointment) => {
						const status = getAppointmentStatusPresentation(appointment.status, Viewer.CUSTOMER)
						return (
							<li key={appointment.id} className={`${block}__item`}>
								<Link
									className={`${block}__link`}
									to="/conta/agendamentos/$appointmentId"
									params={{ appointmentId: appointment.id }}
								>
									<span className={`${block}__when`}>
										<span className={`${block}__time num`}>{appointment.startTime}</span>
										<span className={`${block}__date`}>{formatLongDate(appointment.date)}</span>
									</span>
									<span className={`${block}__content`}>
										<span className={`${block}__title`}>{appointment.service.name}</span>
										<span className={`${block}__store`}>{appointment.storeName}</span>
										<StatusBadgeComponent label={status.label} tone={status.tone} />
									</span>
								</Link>
							</li>
						)
					})}
				</ul>
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/conta/agendamentos/')({
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: CustomerAppointmentsPage,
})
