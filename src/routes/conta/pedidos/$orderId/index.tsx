import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { customerOrdersApi } from '../../../../api/orders/index.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { OrderSummaryComponent } from '../../../../components/order-summary/index.tsx'
import { BackLinkComponent } from '../../../../components/ui/back-link/index.tsx'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { StatusActionsComponent } from '../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { StatusHistoryComponent } from '../../../../components/ui/status-history/index.tsx'
import { StepsBarComponent } from '../../../../components/ui/steps-bar/index.tsx'
import { WhatsappButtonComponent } from '../../../../components/ui/whatsapp-button/index.tsx'
import { Viewer } from '../../../../domain/order-status/enums.ts'
import {
	getOrderActionPresentation,
	getOrderActions,
	getOrderProgress,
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
		<>
			<BackLinkComponent to="/conta/pedidos" label="Meus pedidos" />
			<QueryStateComponent
				isLoading={order.isLoading}
				error={order.error}
				isEmpty={false}
				emptyTitle=""
				onRetry={() => void order.refetch()}
			>
				{data && (
					<>
						<PageHeaderComponent
							title={`Pedido #${data.number}`}
							titleAside={
								<StatusBadgeComponent
									{...getOrderStatusPresentation(data.status, data.fulfillment, Viewer.CUSTOMER)}
								/>
							}
							description={
								<>
									<Link to="/loja/cardapio/$slug" params={{ slug: data.storeSlug }}>
										{data.storeName}
									</Link>
									, feito em {formatDateTime(data.createdAt)}
								</>
							}
							actions={
								<>
									<StatusActionsComponent
										actions={getOrderActions(data.status, Viewer.CUSTOMER).map((action) => ({
											key: action,
											...getOrderActionPresentation(action, data.fulfillment),
										}))}
										size="md"
										confirmText="A loja ainda não aceitou, então dá para cancelar sem custo. Não dá para desfazer."
										onAct={cancel}
									/>
									<WhatsappButtonComponent
										phone={data.storePhone}
										contactName={data.storeName}
										message={buildCustomerToStoreMessage({
											customerName: data.customer.name,
											orderNumber: data.number,
										})}
										label="Falar com a loja"
									/>
								</>
							}
						/>

						<CardComponent padding="md">
							<StepsBarComponent {...getOrderProgress(data.status, data.fulfillment)} />
						</CardComponent>

						<div className={`${block}__columns`}>
							<CardComponent padding="md" className={`${block}__main`}>
								<CardComponent.Header title="O que você pediu" />
								<OrderSummaryComponent order={data} />
							</CardComponent>
							<CardComponent padding="sm" className={`${block}__aside`}>
								<CardComponent.Header size="sm" title="Histórico" />
								<StatusHistoryComponent
									events={data.history.map((event) => ({
										label: getOrderStatusPresentation(
											event.status,
											data.fulfillment,
											Viewer.CUSTOMER,
										).label,
										actorName: event.actorName,
										createdAt: event.createdAt,
									}))}
								/>
							</CardComponent>
						</div>
					</>
				)}
			</QueryStateComponent>
		</>
	)
}

export const Route = createFileRoute('/conta/pedidos/$orderId/')({ component: CustomerOrderPage })
