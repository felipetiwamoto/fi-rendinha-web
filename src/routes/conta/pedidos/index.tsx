import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { customerOrdersApi } from '../../../api/orders/index.ts'
import { queryKeys } from '../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../components/ui/status-badge/index.tsx'
import { formatMoney } from '../../../domain/money/index.ts'
import { Viewer } from '../../../domain/order-status/enums.ts'
import { FULFILLMENT_LABELS, getOrderStatusPresentation } from '../../../domain/order-status/index.ts'
import { formatDateTime } from '../../../utils/format/index.ts'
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
		<div className={block}>
			<PageHeaderComponent title="Meus pedidos" description="Do mais recente para o mais antigo." />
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
							<li key={order.id} className={`${block}__item`}>
								<Link
									className={`${block}__link`}
									to="/conta/pedidos/$orderId"
									params={{ orderId: order.id }}
								>
									<span className={`${block}__header`}>
										<span className={`${block}__title`}>
											Pedido <span className="num">{order.number}</span>, {order.storeName}
										</span>
										<span className={`${block}__total num`}>{formatMoney(order.totalCents)}</span>
									</span>
									<span className={`${block}__meta`}>
										<span className="figure_mono">{formatDateTime(order.createdAt)}</span>
										<span>{FULFILLMENT_LABELS[order.fulfillment]}</span>
									</span>
									<StatusBadgeComponent label={status.label} tone={status.tone} />
								</Link>
							</li>
						)
					})}
				</ul>
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/conta/pedidos/')({ component: CustomerOrdersPage })
