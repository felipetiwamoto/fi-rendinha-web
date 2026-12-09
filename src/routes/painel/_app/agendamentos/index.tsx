import { Pagination, Tabs } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { storeAppointmentsApi } from '../../../../api/services/index.ts'
import type { Appointment } from '../../../../api/services/types.ts'
import { isServicesFeatureEnabled } from '../../../../api/stores/index.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import type { AppointmentAction } from '../../../../domain/appointment-status/enums.ts'
import { formatLongDate } from '../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { AppointmentCardComponent } from '../-components/appointment-card/index.tsx'
import { APPOINTMENTS_TAB_LABELS, APPOINTMENTS_TAB_STATUSES, AppointmentsTab } from './enums.ts'
import './styles.css'
import type { AppointmentDayGroup, AppointmentsPageProps, AppointmentsSearch } from './types.ts'

const block = 'appointments_page'

/** Mesmo critério dos pedidos: polling de 30 s só com a aba visível. */
const REFRESH_INTERVAL_MS = 30_000

const TABS = Object.values(AppointmentsTab)

const isAppointmentsTab = (value: unknown): value is AppointmentsTab => {
	return TABS.includes(value as AppointmentsTab)
}

const filterByTab = (appointments: Appointment[], tab: AppointmentsTab): Appointment[] => {
	if (tab === AppointmentsTab.ALL) return appointments

	return appointments.filter((appointment) => APPOINTMENTS_TAB_STATUSES[tab].includes(appointment.status))
}

/** Em ordem de data e hora, separados por dia: é assim que a loja lê a própria agenda. */
const groupByDay = (appointments: Appointment[]): AppointmentDayGroup[] => {
	const sorted = [...appointments].sort((appointmentA, appointmentB) =>
		`${appointmentA.date}${appointmentA.startTime}`.localeCompare(`${appointmentB.date}${appointmentB.startTime}`),
	)
	const groups: AppointmentDayGroup[] = []

	for (const appointment of sorted) {
		const last = groups.at(-1)
		if (last?.date === appointment.date) last.appointments.push(appointment)
		else groups.push({ date: appointment.date, appointments: [appointment] })
	}

	return groups
}

const AppointmentsPage = (_props: AppointmentsPageProps): JSX.Element => {
	const { page = 1, aba = AppointmentsTab.PENDING } = Route.useSearch()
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
	const groups = groupByDay(filterByTab(items, aba))

	const updateSearch = (next: AppointmentsSearch): void => {
		void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })
	}

	const act = async (appointment: Appointment, action: AppointmentAction): Promise<void> => {
		await storeAppointmentsApi.act(appointment.id, action)
		await queryClient.invalidateQueries({ queryKey: ['store-appointments'] })
		showSuccessNotification(`Agendamento ${appointment.number} atualizado.`)
	}

	return (
		<>
			<PageHeaderComponent
				title="Agendamentos"
				description="Pedidos de horário dos clientes. Um pedido pendente já segura a vaga até você aceitar ou recusar."
			/>

			<Tabs
				value={aba}
				onChange={(value) => updateSearch({ aba: isAppointmentsTab(value) ? value : AppointmentsTab.PENDING })}
			>
				<Tabs.List>
					{TABS.map((tab) => {
						const count = filterByTab(items, tab).length

						return (
							<Tabs.Tab key={tab} value={tab}>
								{APPOINTMENTS_TAB_LABELS[tab]}
								{tab === AppointmentsTab.PENDING && count > 0 && (
									<span className={`${block}__count`}>{count}</span>
								)}
							</Tabs.Tab>
						)
					})}
				</Tabs.List>
			</Tabs>

			<QueryStateComponent
				isLoading={appointments.isLoading}
				error={appointments.error}
				isEmpty={groups.length === 0}
				emptyTitle={items.length === 0 ? 'Nenhum agendamento ainda' : 'Nada nesta aba'}
				emptyDescription={
					items.length === 0
						? 'Quando um cliente pedir um horário pela sua página, ele aparece aqui para você aceitar.'
						: 'Troque de aba para ver os outros agendamentos desta página.'
				}
				skeletonRows={6}
				onRetry={() => void appointments.refetch()}
			>
				{groups.map((group) => (
					<section key={group.date} className={`${block}__day`} aria-label={formatLongDate(group.date)}>
						<h2 className={`${block}__date`}>{formatLongDate(group.date)}</h2>
						{group.appointments.map((appointment) => (
							<AppointmentCardComponent key={appointment.id} appointment={appointment} onAct={act} />
						))}
					</section>
				))}
			</QueryStateComponent>

			{totalPages > 1 && (
				<Pagination
					className={`${block}__pagination`}
					total={totalPages}
					value={page}
					onChange={(nextPage) => updateSearch({ page: nextPage })}
				/>
			)}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/agendamentos/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	validateSearch: (search: Record<string, unknown>): AppointmentsSearch => ({
		page: Number(search.page) > 1 ? Number(search.page) : undefined,
		aba: isAppointmentsTab(search.aba) && search.aba !== AppointmentsTab.PENDING ? search.aba : undefined,
	}),
	component: AppointmentsPage,
})
