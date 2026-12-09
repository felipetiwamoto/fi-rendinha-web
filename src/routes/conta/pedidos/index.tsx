import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { customerOrdersApi } from '../../../api/orders/index.ts'
import { queryKeys } from '../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../components/ui/status-badge/index.tsx'
import { StoreMarkComponent } from '../../../components/ui/store-mark/index.tsx'
import { formatMoney } from '../../../domain/money/index.ts'
import { Viewer } from '../../../domain/order-status/enums.ts'
import { FULFILLMENT_LABELS, getOrderStatusPresentation } from '../../../domain/order-status/index.ts'
import { formatItemsSummary, formatRelativeDay } from '../../../utils/format/index.ts'
import './styles.css'
import type { CustomerOrdersPageProps } from './types.ts'

const block = 'customer_orders_page'

/** O status muda do lado da loja; 30 s basta para o cliente ver sem recarregar. */
const REFRESH_INTERVAL_MS = 30_000

const CustomerOrdersPage = (_props: CustomerOrdersPageProps): JSX.Element => {
	const orders = useQuery({
		queryKey: queryKeys.customerOrders,
		queryFn: customerOrdersApi.list,
		refetchInterval: REFRESH_INTERVAL_MS,
	})

	const items = orders.data ?? []

	return (
		<>
			<PageHeaderComponent title="Meus pedidos" description="Os pedidos que você fez em lojas da Rendinha." />
			<QueryStateComponent
				isLoading={orders.isLoading}
				error={orders.error}
				isEmpty={items.length === 0}
				emptyTitle="Você ainda não fez pedidos"
				emptyDescription="Quando finalizar uma compra numa loja do Rendinha, o pedido aparece aqui."
				onRetry={() => void orders.refetch()}
			>
				<ul className={`${block}__list`}>
					{items.map((order) => {
						const status = getOrderStatusPresentation(order.status, order.fulfillment, Viewer.CUSTOMER)

						return (
							<li key={order.id}>
								<Link
									className={`${block}__link`}
									to="/conta/pedidos/$orderId"
									params={{ orderId: order.id }}
								>
									<StoreMarkComponent name={order.storeName} size="md" />
									<span className={`${block}__content`}>
										<span className={`${block}__heading`}>
											<span className={`${block}__title`}>{order.storeName}</span>
											<span className={`${block}__number`}>#{order.number}</span>
										</span>
										<span className={`${block}__items`}>{formatItemsSummary(order.items)}</span>
										<span className={`${block}__meta`}>
											{formatRelativeDay(order.createdAt)},{' '}
											{FULFILLMENT_LABELS[order.fulfillment]}
										</span>
									</span>
									<span className={`${block}__aside`}>
										<span className={`${block}__total`}>{formatMoney(order.totalCents)}</span>
										<StatusBadgeComponent label={status.label} tone={status.tone} />
									</span>
								</Link>
							</li>
						)
					})}
				</ul>
			</QueryStateComponent>
		</>
	)
}

export const Route = createFileRoute('/conta/pedidos/')({ component: CustomerOrdersPage })
