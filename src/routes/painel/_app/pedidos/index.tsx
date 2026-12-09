import { Button, Group, Pagination } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { storeOrdersApi } from '../../../../api/orders/index.ts'
import type { Order } from '../../../../api/orders/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { formatMoney } from '../../../../domain/money/index.ts'
import { Viewer, type OrderAction } from '../../../../domain/order-status/enums.ts'
import { FULFILLMENT_LABELS, getOrderStatusPresentation, isOrderOpen } from '../../../../domain/order-status/index.ts'
import { formatDateTime, formatTime } from '../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { OrderDetailComponent } from '../-components/order-detail/index.tsx'
import './styles.css'
import type { OrdersPageProps, OrdersSearch } from './types.ts'

const block = 'orders_page'

/**
 * Polling a cada 30 s, parado quando a aba não está visível. Para uma loja de bairro o atraso é
 * aceitável e evita manter conexão aberta (SSE) num servidor simples. Ver docs/arquitetura.md.
 */
const REFRESH_INTERVAL_MS = 30_000

const OrdersPage = (_props: OrdersPageProps): JSX.Element => {
	const { page = 1, pedido } = Route.useSearch()
	const navigate = Route.useNavigate()
	const queryClient = useQueryClient()

	const orders = useQuery({
		queryKey: queryKeys.storeOrders(page),
		queryFn: () => storeOrdersApi.list(page),
		refetchInterval: REFRESH_INTERVAL_MS,
		refetchIntervalInBackground: false,
		placeholderData: (previous) => previous,
	})

	const items = orders.data?.items ?? []
	const totalPages = orders.data?.totalPages ?? 1
	const openCount = items.filter((order) => isOrderOpen(order.status)).length
	const selected = items.find((order) => order.id === pedido) ?? null

	const updateSearch = (next: OrdersSearch): void => {
		void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })
	}

	const act = async (order: Order, action: OrderAction): Promise<void> => {
		await storeOrdersApi.act(order.id, action)
		await queryClient.invalidateQueries({ queryKey: ['store-orders'] })
		showSuccessNotification(`Pedido ${order.number} atualizado.`)
	}

	const description = orders.data
		? `${openCount} ${openCount === 1 ? 'pedido pede' : 'pedidos pedem'} sua atenção nesta página. A lista se atualiza sozinha; última vez às ${formatTime(new Date(orders.dataUpdatedAt).toISOString())}.`
		: 'Os pedidos mais recentes primeiro. A lista se atualiza sozinha.'

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Pedidos"
				description={description}
				actions={
					<Button variant="default" loading={orders.isFetching} onClick={() => void orders.refetch()}>
						Atualizar agora
					</Button>
				}
			/>

			<QueryStateComponent
				isLoading={orders.isLoading}
				error={orders.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhum pedido ainda"
				emptyDescription="Quando um cliente finalizar uma compra na sua página, o pedido aparece aqui."
				skeletonRows={8}
				onRetry={() => void orders.refetch()}
			>
				<div className={`${block}__table_wrapper`}>
					<table className={`${block}__table`}>
						<thead>
							<tr>
								<th className={`${block}__head`}>Número</th>
								<th className={`${block}__head`}>Feito em</th>
								<th className={`${block}__head`}>Cliente</th>
								<th className={`${block}__head`}>Modalidade</th>
								<th className={`${block}__head ${block}__head--number`}>Total</th>
								<th className={`${block}__head`}>Situação</th>
								<th className={`${block}__head`}>
									<span className="visually-hidden">Abrir</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{items.map((order) => {
								const status = getOrderStatusPresentation(order.status, order.fulfillment, Viewer.STORE)
								const isOpen = isOrderOpen(order.status)

								return (
									<tr
										key={order.id}
										className={`${block}__item ${isOpen ? '' : `${block}__item--closed`}`}
									>
										<td className={`${block}__number num`}>{order.number}</td>
										<td className={`${block}__date figure_mono`}>
											{formatDateTime(order.createdAt)}
										</td>
										<td>{order.customer.name}</td>
										<td className={`${block}__text`}>{FULFILLMENT_LABELS[order.fulfillment]}</td>
										<td className={`${block}__total num`}>{formatMoney(order.totalCents)}</td>
										<td>
											<StatusBadgeComponent label={status.label} tone={status.tone} />
										</td>
										<td>
											<Group justify="flex-end">
												<Button
													size="xs"
													variant={isOpen ? 'filled' : 'default'}
													onClick={() => updateSearch({ pedido: order.id })}
													aria-label={`Abrir pedido ${order.number}`}
												>
													{isOpen ? 'Atender' : 'Ver'}
												</Button>
											</Group>
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>

				{totalPages > 1 && (
					<Pagination
						mt="md"
						total={totalPages}
						value={page}
						onChange={(nextPage) => updateSearch({ page: nextPage, pedido: undefined })}
					/>
				)}
			</QueryStateComponent>

			<OrderDetailComponent order={selected} onAct={act} onClose={() => updateSearch({ pedido: undefined })} />
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/pedidos/')({
	validateSearch: (search: Record<string, unknown>): OrdersSearch => ({
		page: Number(search.page) > 1 ? Number(search.page) : undefined,
		pedido: typeof search.pedido === 'string' ? search.pedido : undefined,
	}),
	component: OrdersPage,
})
