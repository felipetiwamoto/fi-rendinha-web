import { Pagination } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { storeAppointmentsApi } from '../../../../api/services/index.ts'
import type { Appointment } from '../../../../api/services/types.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { StatusActionsComponent } from '../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { WhatsappButtonComponent } from '../../../../components/ui/whatsapp-button/index.tsx'
import type { AppointmentAction } from '../../../../domain/appointment-status/enums.ts'
import {
	getAppointmentActionPresentation,
	getAppointmentActions,
	getAppointmentStatusPresentation,
} from '../../../../domain/appointment-status/index.ts'
import { formatMoney } from '../../../../domain/money/index.ts'
import { Viewer } from '../../../../domain/order-status/enums.ts'
import { buildStoreToCustomerMessage } from '../../../../domain/whatsapp/index.ts'
import { formatLongDate } from '../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { isServicesFeatureEnabled } from '../../../../api/stores/index.ts'
import './styles.css'
import type { AppointmentsPageProps, AppointmentsSearch } from './types.ts'

const block = 'appointments_page'

/** Mesmo critério dos pedidos: polling de 30 s só com a aba visível. */
const REFRESH_INTERVAL_MS = 30_000

const AppointmentsPage = (_props: AppointmentsPageProps): JSX.Element => {
	const { page = 1 } = Route.useSearch()
	const navigate = Route.useNavigate()
	const queryClient = useQueryClient()

	const appointments = useQuery({
		queryKey: queryKeys.storeAppointments(page),
		queryFn: () => storeAppointmentsApi.list(page),
		refetchInterval: REFRESH_INTERVAL_MS,
		refetchIntervalInBackground: false,
		placeholderData: (previous) => previous,
	})

	const items = appointments.data?.items ?? []
	const totalPages = appointments.data?.totalPages ?? 1

	const act = async (appointment: Appointment, action: AppointmentAction): Promise<void> => {
		await storeAppointmentsApi.act(appointment.id, action)
		await queryClient.invalidateQueries({ queryKey: ['store-appointments'] })
		showSuccessNotification(`Agendamento ${appointment.number} atualizado.`)
	}

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Agendamentos"
				description="Pedidos de horário dos clientes. Um pedido pendente já segura a vaga até você aceitar ou recusar."
			/>

			<QueryStateComponent
				isLoading={appointments.isLoading}
				error={appointments.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhum agendamento ainda"
				emptyDescription="Quando um cliente pedir um horário pela sua página, ele aparece aqui para você aceitar."
				skeletonRows={6}
				onRetry={() => void appointments.refetch()}
			>
				<ul className={`${block}__list`}>
					{items.map((appointment) => {
						const status = getAppointmentStatusPresentation(appointment.status, Viewer.STORE)
						const actions = getAppointmentActions(appointment.status, Viewer.STORE).map((action) => ({
							key: action,
							...getAppointmentActionPresentation(action),
						}))

						return (
							<li key={appointment.id} className={`${block}__item`}>
								<div className={`${block}__when`}>
									<p className={`${block}__time num`}>
										{appointment.startTime} às {appointment.endTime}
									</p>
									<p className={`${block}__date`}>{formatLongDate(appointment.date)}</p>
								</div>
								<div className={`${block}__content`}>
									<p className={`${block}__service`}>
										{appointment.service.name}
										<span className={`${block}__price num`}>
											{formatMoney(appointment.service.priceCents)}
										</span>
									</p>
									<p className={`${block}__customer`}>
										{appointment.customer.name}, agendamento {appointment.number}
									</p>
									<StatusBadgeComponent label={status.label} tone={status.tone} />
								</div>
								<div className={`${block}__actions`}>
									<StatusActionsComponent
										actions={actions}
										size="xs"
										confirmText={`${appointment.customer.name} vai ver essa mudança no agendamento ${appointment.number}. Não dá para desfazer.`}
										onAct={(action) => act(appointment, action as AppointmentAction)}
									/>
									<WhatsappButtonComponent
										phone={appointment.customer.phone}
										message={buildStoreToCustomerMessage({
											customerName: appointment.customer.name,
											storeName: appointment.storeName,
										})}
									/>
								</div>
							</li>
						)
					})}
				</ul>

				{totalPages > 1 && (
					<Pagination
						mt="md"
						total={totalPages}
						value={page}
						onChange={(nextPage) => void navigate({ search: { page: nextPage }, replace: true })}
					/>
				)}
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/agendamentos/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	validateSearch: (search: Record<string, unknown>): AppointmentsSearch => ({
		page: Number(search.page) > 1 ? Number(search.page) : undefined,
	}),
	component: AppointmentsPage,
})
