import { Button, Group } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { customerOrdersApi } from '../../../../api/orders/index.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { OrderSummaryComponent } from '../../../../components/order-summary/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { StatusActionsComponent } from '../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { StatusHistoryComponent } from '../../../../components/ui/status-history/index.tsx'
import { WhatsappButtonComponent } from '../../../../components/ui/whatsapp-button/index.tsx'
import { Viewer } from '../../../../domain/order-status/enums.ts'
import {
	getOrderActionPresentation,
	getOrderActions,
	getOrderStatusPresentation,
} from '../../../../domain/order-status/index.ts'
import { buildCustomerToStoreMessage } from '../../../../domain/whatsapp/index.ts'
import { formatDateTime } from '../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import './styles.css'
import type { CustomerOrderPageProps } from './types.ts'

const block = 'customer_order_page'

const REFRESH_INTERVAL_MS = 30_000

const CustomerOrderPage = (_props: CustomerOrderPageProps): JSX.Element => {
	const { orderId } = Route.useParams()
	const queryClient = useQueryClient()

	const order = useQuery({
		queryKey: queryKeys.customerOrder(orderId),
		queryFn: () => customerOrdersApi.get(orderId),
		refetchInterval: REFRESH_INTERVAL_MS,
	})

	const cancel = async (): Promise<void> => {
		await customerOrdersApi.cancel(orderId)
		await queryClient.invalidateQueries({ queryKey: queryKeys.customerOrders })
		showSuccessNotification('Pedido cancelado.')
	}

	const data = order.data

	return (
		<div className={block}>
			<Button
				renderRoot={(props) => <Link {...props} to="/conta/pedidos" />}
				variant="subtle"
				size="compact-sm"
				mb="md"
			>
				Todos os pedidos
			</Button>
			<QueryStateComponent
				isLoading={order.isLoading}
				error={order.error}
				isEmpty={false}
				emptyTitle=""
				onRetry={() => void order.refetch()}
			>
				{data && (
					<div className={`${block}__layout`}>
						<section className={`${block}__head`}>
							<h1 className={`${block}__title`}>
								Pedido <span className="num">{data.number}</span>
							</h1>
							<p className={`${block}__store`}>
								<Link to="/loja/cardapio/$slug" params={{ slug: data.storeSlug }}>
									{data.storeName}
								</Link>
								, feito em <span className="figure_mono">{formatDateTime(data.createdAt)}</span>
							</p>
							<StatusBadgeComponent
								{...getOrderStatusPresentation(data.status, data.fulfillment, Viewer.CUSTOMER)}
							/>
							<Group gap="xs">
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
									actions={getOrderActions(data.status, Viewer.CUSTOMER).map((action) => ({
										key: action,
										...getOrderActionPresentation(action, data.fulfillment),
									}))}
									confirmText="A loja ainda não aceitou, então dá para cancelar sem custo. Não dá para desfazer."
									onAct={cancel}
								/>
							</Group>
						</section>

						<section className={`${block}__section`}>
							<h2 className={`${block}__subtitle`}>O que você pediu</h2>
							<OrderSummaryComponent order={data} />
						</section>

						<section className={`${block}__section`}>
							<h2 className={`${block}__subtitle`}>Histórico</h2>
							<StatusHistoryComponent
								events={data.history.map((event) => ({
									label: getOrderStatusPresentation(event.status, data.fulfillment, Viewer.CUSTOMER)
										.label,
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

export const Route = createFileRoute('/conta/pedidos/$orderId/')({ component: CustomerOrderPage })
