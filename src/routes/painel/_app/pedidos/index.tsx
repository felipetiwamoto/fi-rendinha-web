import { Button, Pagination, Tabs, TextInput } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { storeOrdersApi } from '../../../../api/orders/index.ts'
import type { Order } from '../../../../api/orders/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { IconComponent } from '../../../../components/ui/icon/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { formatTime } from '../../../../utils/format/index.ts'
import { OrderTableComponent } from '../-components/order-table/index.tsx'
import { ORDERS_TAB_LABELS, ORDERS_TAB_STATUSES, OrdersTab } from './enums.ts'
import './styles.css'
import type { OrdersPageProps, OrdersSearch } from './types.ts'

const block = 'orders_page'

/**
 * Polling a cada 30 s, parado quando a aba não está visível. Para uma loja de bairro o atraso é
 * aceitável e evita manter conexão aberta (SSE) num servidor simples. Ver docs/arquitetura.md.
 */
const REFRESH_INTERVAL_MS = 30_000

const TABS = Object.values(OrdersTab)

const isOrdersTab = (value: unknown): value is OrdersTab => {
	return TABS.includes(value as OrdersTab)
}

const filterByTab = (orders: Order[], tab: OrdersTab): Order[] => {
	if (tab === OrdersTab.ALL) return orders

	return orders.filter((order) => ORDERS_TAB_STATUSES[tab].includes(order.status))
}

/** Busca pelo número ("12", "#12") ou por parte do nome do cliente. */
const filterBySearch = (orders: Order[], search: string): Order[] => {
	const term = search.trim().replace(/^#/, '').toLocaleLowerCase('pt-BR')
	if (term === '') return orders

	return orders.filter(
		(order) => String(order.number) === term || order.customer.name.toLocaleLowerCase('pt-BR').includes(term),
	)
}

const OrdersPage = (_props: OrdersPageProps): JSX.Element => {
	const { page = 1, aba = OrdersTab.ALL } = Route.useSearch()
	const navigate = Route.useNavigate()
	const [search, setSearch] = useState<string>('')

	const orders = useQuery({
		queryKey: queryKeys.storeOrders(page),
		queryFn: () => storeOrdersApi.list(page),
		refetchInterval: REFRESH_INTERVAL_MS,
		refetchIntervalInBackground: false,
		placeholderData: (previous) => previous,
	})

	const items = orders.data?.items ?? []
	const totalPages = orders.data?.totalPages ?? 1
	const visible = filterBySearch(filterByTab(items, aba), search)
	const updatedAt = orders.data ? formatTime(new Date(orders.dataUpdatedAt).toISOString()) : null

	const updateSearch = (next: OrdersSearch): void => {
		void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })
	}

	const countFor = (tab: OrdersTab): number => {
		return filterByTab(items, tab).length
	}

	return (
		<>
			<PageHeaderComponent
				title="Pedidos"
				description={
					updatedAt
						? `A lista se atualiza sozinha a cada 30 segundos. Última vez às ${updatedAt}.`
						: 'Os pedidos mais recentes primeiro. A lista se atualiza sozinha.'
				}
				actions={
					<Button variant="default" loading={orders.isFetching} onClick={() => void orders.refetch()}>
						Atualizar agora
					</Button>
				}
			/>

			<div className={`${block}__toolbar`}>
				<Tabs
					className={`${block}__tabs`}
					value={aba}
					onChange={(value) => updateSearch({ aba: isOrdersTab(value) ? value : OrdersTab.ALL })}
				>
					<Tabs.List>
						{TABS.map((tab) => (
							<Tabs.Tab key={tab} value={tab}>
								{ORDERS_TAB_LABELS[tab]}
								{tab !== OrdersTab.ALL && countFor(tab) > 0 && (
									<span className={`${block}__count`}>{countFor(tab)}</span>
								)}
							</Tabs.Tab>
						))}
					</Tabs.List>
				</Tabs>
				<TextInput
					className={`${block}__search`}
					aria-label="Buscar pedido"
					placeholder="Buscar por número ou cliente"
					leftSection={<IconComponent name="search" size={16} />}
					value={search}
					onChange={(event) => setSearch(event.currentTarget.value)}
				/>
			</div>

			<QueryStateComponent
				isLoading={orders.isLoading}
				error={orders.error}
				isEmpty={visible.length === 0}
				emptyTitle={items.length === 0 ? 'Nenhum pedido ainda' : 'Nenhum pedido aqui'}
				emptyDescription={
					items.length === 0
						? 'Quando um cliente finalizar uma compra na sua página, o pedido aparece aqui.'
						: 'Troque de aba ou limpe a busca para ver os outros pedidos desta página.'
				}
				skeletonRows={8}
				onRetry={() => void orders.refetch()}
			>
				<CardComponent padding="none">
					<OrderTableComponent orders={visible} />
				</CardComponent>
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

export const Route = createFileRoute('/painel/_app/pedidos/')({
	validateSearch: (search: Record<string, unknown>): OrdersSearch => ({
		page: Number(search.page) > 1 ? Number(search.page) : undefined,
		aba: isOrdersTab(search.aba) && search.aba !== OrdersTab.ALL ? search.aba : undefined,
	}),
	component: OrdersPage,
})
