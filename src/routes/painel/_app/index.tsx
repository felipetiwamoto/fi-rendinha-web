import { SegmentedControl } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { authApi } from '../../../api/auth/index.ts'
import { storeOrdersApi } from '../../../api/orders/index.ts'
import type { Order } from '../../../api/orders/types.ts'
import { queryKeys } from '../../../api/query-keys.ts'
import { isServicesFeatureEnabled, myStoreApi } from '../../../api/stores/index.ts'
import { storeAppointmentsApi } from '../../../api/services/index.ts'
import type { OpeningHours } from '../../../api/stores/types.ts'
import { CardComponent } from '../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../components/ui/page-header/index.tsx'
import { StatCardComponent } from '../../../components/ui/stat-card/index.tsx'
import { isAppointmentHoldingSlot } from '../../../domain/appointment-status/index.ts'
import { OpeningMode } from '../../../domain/opening-hours/enums.ts'
import { describeDayIntervals, getZonedMoment, isStoreOpen } from '../../../domain/opening-hours/index.ts'
import { OrderStatus, type OrderAction } from '../../../domain/order-status/enums.ts'
import { formatToday, getGreeting } from '../../../utils/format/index.ts'
import { showErrorNotification, showSuccessNotification } from '../../../utils/notifications/index.ts'
import { PendingOrderItemComponent } from './-components/pending-order-item/index.tsx'
import { StoreLinkCardComponent } from './-components/store-link-card/index.tsx'
import { StoreStatusBannerComponent } from './-components/store-status-banner/index.tsx'
import { UpcomingAppointmentsComponent } from './-components/upcoming-appointments/index.tsx'
import './-dashboard/styles.css'
import type { DashboardPageProps } from './-dashboard/types.ts'

const block = 'dashboard_page'

/** Mesmo intervalo da lista de pedidos: a tela inicial também mostra pedidos novos sozinha. */
const REFRESH_INTERVAL_MS = 30_000

const UPCOMING_LIMIT = 4

const MODE_OPTIONS = [
	{ value: OpeningMode.OPEN, label: 'Aberta' },
	{ value: OpeningMode.CLOSED, label: 'Fechada' },
	{ value: OpeningMode.SCHEDULE, label: 'Pelo horário' },
]

/** "YYYY-MM-DD" de hoje no fuso da loja, no mesmo formato da data dos agendamentos. */
const getStoreToday = (timezone: string): string => {
	return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date())
}

const isToday = (isoDate: string): boolean => {
	return new Date(isoDate).toDateString() === new Date().toDateString()
}

/** A página 1 traz no máximo 20 pedidos: se todos forem de hoje e houver mais, o número vira "20+". */
const countWithOverflow = (count: number, isPageFull: boolean): string => {
	return isPageFull ? `${count}+` : String(count)
}

const DashboardPage = (_props: DashboardPageProps): JSX.Element => {
	const queryClient = useQueryClient()

	const account = useQuery({ queryKey: queryKeys.authAccount(AccountType.STORE), queryFn: authApi.store.me })
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })
	const openingHours = useQuery({ queryKey: queryKeys.openingHours, queryFn: myStoreApi.getOpeningHours })
	const orders = useQuery({
		queryKey: queryKeys.storeOrders(1),
		queryFn: () => storeOrdersApi.list(1),
		refetchInterval: REFRESH_INTERVAL_MS,
		refetchIntervalInBackground: false,
	})
	const appointments = useQuery({
		queryKey: queryKeys.storeAppointments(1),
		queryFn: () => storeAppointmentsApi.list(1),
		enabled: isServicesFeatureEnabled,
		refetchInterval: REFRESH_INTERVAL_MS,
		refetchIntervalInBackground: false,
	})

	const saveMode = useMutation({
		mutationFn: (mode: OpeningMode) => {
			const current = openingHours.data as OpeningHours
			return myStoreApi.updateOpeningHours({ ...current, mode })
		},
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.openingHours, saved)
			void queryClient.invalidateQueries({ queryKey: ['public-store'] })
		},
		onError: (error) => showErrorNotification(error),
	})

	const timezone = profile.data?.timezone ?? 'America/Sao_Paulo'
	const storeToday = getStoreToday(timezone)
	const orderItems = orders.data?.items ?? []
	const isOrdersPageFull = (orders.data?.totalPages ?? 1) > 1
	const pendingOrders = orderItems.filter((order) => order.status === OrderStatus.AWAITING_APPROVAL)
	const todayOrders = orderItems.filter((order) => isToday(order.createdAt))
	const inProgressCount = orderItems.filter((order) => order.status === OrderStatus.IN_PROGRESS).length
	const upcomingAppointments = (appointments.data?.items ?? [])
		.filter((appointment) => appointment.date >= storeToday)
		.filter((appointment) => isAppointmentHoldingSlot(appointment.status))
		.sort((appointmentA, appointmentB) =>
			`${appointmentA.date}${appointmentA.startTime}`.localeCompare(
				`${appointmentB.date}${appointmentB.startTime}`,
			),
		)
	const todayAppointmentsCount = upcomingAppointments.filter((appointment) => appointment.date === storeToday).length
	const firstName = account.data?.name.split(' ')[0]

	const mode = saveMode.isPending && saveMode.variables ? saveMode.variables : openingHours.data?.mode
	const isOpen = openingHours.data
		? isStoreOpen(mode ?? OpeningMode.SCHEDULE, openingHours.data.schedule, timezone)
		: false
	const todayHours = openingHours.data
		? describeDayIntervals(openingHours.data.schedule[getZonedMoment(timezone).weekday])
		: ''

	const act = async (order: Order, action: OrderAction): Promise<void> => {
		await storeOrdersApi.act(order.id, action)
		await queryClient.invalidateQueries({ queryKey: ['store-orders'] })
		showSuccessNotification(`Pedido ${order.number} atualizado.`)
	}

	return (
		<>
			<PageHeaderComponent
				overline={formatToday()}
				title={firstName ? `${getGreeting()}, ${firstName}` : getGreeting()}
				actions={
					openingHours.data && (
						<SegmentedControl
							aria-label="Funcionamento da loja"
							data={MODE_OPTIONS}
							value={mode}
							disabled={saveMode.isPending}
							onChange={(value) => saveMode.mutate(value as OpeningMode)}
						/>
					)
				}
			/>

			{openingHours.data && mode && (
				<StoreStatusBannerComponent mode={mode} isOpen={isOpen} todayHours={todayHours} />
			)}

			<div className={`${block}__stats`}>
				<StatCardComponent
					label="Pedidos hoje"
					value={countWithOverflow(
						todayOrders.length,
						isOrdersPageFull && todayOrders.length === orderItems.length,
					)}
				/>
				<StatCardComponent label="Aguardando aprovação" value={String(pendingOrders.length)} highlight />
				<StatCardComponent label="Em preparo" value={String(inProgressCount)} />
				{isServicesFeatureEnabled && (
					<StatCardComponent label="Agendamentos hoje" value={String(todayAppointmentsCount)} />
				)}
			</div>

			<div className={`${block}__columns`}>
				<CardComponent className={`${block}__orders`}>
					<CardComponent.Header
						title="Aguardando aprovação"
						aside={<Link to="/painel/pedidos">Ver todos os pedidos</Link>}
					/>
					{pendingOrders.map((order) => (
						<PendingOrderItemComponent key={order.id} order={order} onAct={act} />
					))}
					{!orders.isLoading && pendingOrders.length === 0 && (
						<p className={`${block}__empty`}>Tudo aprovado. Novos pedidos aparecem aqui na hora.</p>
					)}
					{orders.isLoading && <p className={`${block}__empty`}>Carregando pedidos...</p>}
					{orders.error && <p className={`${block}__empty`}>{orders.error.message}</p>}
				</CardComponent>

				<aside className={`${block}__aside`}>
					{profile.data && <StoreLinkCardComponent publicSlug={profile.data.publicSlug} />}
					{isServicesFeatureEnabled && (
						<UpcomingAppointmentsComponent
							appointments={upcomingAppointments.slice(0, UPCOMING_LIMIT)}
							today={storeToday}
						/>
					)}
				</aside>
			</div>
		</>
	)
}

export const Route = createFileRoute('/painel/_app/')({ component: DashboardPage })
