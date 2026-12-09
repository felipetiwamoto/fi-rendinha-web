import { Alert, Skeleton } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { storeOrdersApi } from '../../../../../api/orders/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { OrderSummaryComponent } from '../../../../../components/order-summary/index.tsx'
import { BackLinkComponent } from '../../../../../components/ui/back-link/index.tsx'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../../components/ui/page-header/index.tsx'
import { StatusActionsComponent } from '../../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { StatusHistoryComponent } from '../../../../../components/ui/status-history/index.tsx'
import { WhatsappButtonComponent } from '../../../../../components/ui/whatsapp-button/index.tsx'
import { Viewer, type OrderAction } from '../../../../../domain/order-status/enums.ts'
import {
	FULFILLMENT_LABELS,
	getOrderActionPresentation,
	getOrderActions,
	getOrderStatusPresentation,
} from '../../../../../domain/order-status/index.ts'
import { buildStoreToCustomerMessage, formatPhone } from '../../../../../domain/whatsapp/index.ts'
import { formatDateTime, formatDeliveryAddress, formatTime } from '../../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import './styles.css'
import type { OrderPageProps } from './types.ts'

const block = 'order_page'

/** O pedido aberto também se atualiza sozinho, para a loja ver um cancelamento do cliente. */
const REFRESH_INTERVAL_MS = 30_000

/** "Feito hoje às 14:21" ou "Feito em 08/12/2026, 14:21". */
const describeCreatedAt = (isoDate: string): string => {
	const isToday = new Date(isoDate).toDateString() === new Date().toDateString()
	if (isToday) return `Feito hoje às ${formatTime(isoDate)}`

	return `Feito em ${formatDateTime(isoDate)}`
}

const OrderPage = (_props: OrderPageProps): JSX.Element => {
	const { orderId } = Route.useParams()
	const queryClient = useQueryClient()

	const order = useQuery({
		queryKey: queryKeys.storeOrder(orderId),
		queryFn: () => storeOrdersApi.get(orderId),
		refetchInterval: REFRESH_INTERVAL_MS,
		refetchIntervalInBackground: false,
	})

	const act = async (action: OrderAction): Promise<void> => {
		const updated = await storeOrdersApi.act(orderId, action)
		queryClient.setQueryData(queryKeys.storeOrder(orderId), updated)
		await queryClient.invalidateQueries({ queryKey: ['store-orders'] })
		showSuccessNotification(`Pedido ${updated.number} atualizado.`)
	}

	if (order.error)
		return (
			<>
				<BackLinkComponent to="/painel/pedidos" label="Pedidos" />
				<Alert color="red">{order.error.message}</Alert>
			</>
		)

	if (!order.data)
		return (
			<>
				<BackLinkComponent to="/painel/pedidos" label="Pedidos" />
				<Skeleton height={420} radius="lg" />
			</>
		)

	const data = order.data
	const status = getOrderStatusPresentation(data.status, data.fulfillment, Viewer.STORE)
	const actions = getOrderActions(data.status, Viewer.STORE).map((action) => ({
		key: action,
		...getOrderActionPresentation(action, data.fulfillment),
	}))
	const history = data.history.map((event) => ({
		label: getOrderStatusPresentation(event.status, data.fulfillment, Viewer.STORE).label,
		actorName: event.actorName,
		createdAt: event.createdAt,
	}))

	return (
		<>
			<BackLinkComponent to="/painel/pedidos" label="Pedidos" />
			<PageHeaderComponent
				title={`Pedido #${data.number}`}
				titleAside={<StatusBadgeComponent label={status.label} tone={status.tone} />}
				description={`${describeCreatedAt(data.createdAt)} para ${FULFILLMENT_LABELS[data.fulfillment].toLowerCase()}`}
				actions={
					<StatusActionsComponent
						actions={actions}
						size="md"
						confirmText={`${data.customer.name} vai ver essa mudança no pedido ${data.number}. Não dá para desfazer.`}
						onAct={(action) => act(action as OrderAction)}
					/>
				}
			/>

			<div className={`${block}__columns`}>
				<CardComponent className={`${block}__main`} padding="md">
					<CardComponent.Header title="Itens" />
					<OrderSummaryComponent order={data} showFulfillment={false} />
				</CardComponent>

				<aside className={`${block}__aside`}>
					<CardComponent padding="sm" className={`${block}__customer`}>
						<CardComponent.Header size="sm" title="Cliente" />
						<p className={`${block}__name`}>{data.customer.name}</p>
						<p className={`${block}__phone`}>{formatPhone(data.customer.phone)}</p>
						<WhatsappButtonComponent
							phone={data.customer.phone}
							contactName={data.customer.name}
							message={buildStoreToCustomerMessage({
								customerName: data.customer.name,
								storeName: data.storeName,
							})}
							label="Chamar no WhatsApp"
							fullWidth
						/>
						<p className={`${block}__hint`}>
							O pagamento é combinado direto com o cliente. A Rendinha não cobra nada pelo pedido.
						</p>
					</CardComponent>

					{data.deliveryAddress && (
						<CardComponent padding="sm" className={`${block}__delivery`}>
							<CardComponent.Header size="sm" title="Entrega" />
							<p className={`${block}__address`}>{formatDeliveryAddress(data.deliveryAddress)}</p>
							{data.deliveryDistanceKm !== null && (
								<p className={`${block}__distance`}>
									{data.deliveryDistanceKm.toLocaleString('pt-BR')} km da loja
								</p>
							)}
						</CardComponent>
					)}

					<CardComponent padding="sm">
						<CardComponent.Header size="sm" title="Histórico" />
						<StatusHistoryComponent events={history} />
					</CardComponent>
				</aside>
			</div>
		</>
	)
}

export const Route = createFileRoute('/painel/_app/pedidos/$orderId/')({ component: OrderPage })
