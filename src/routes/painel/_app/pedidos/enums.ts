import { OrderStatus } from '../../../../domain/order-status/enums.ts'

/** As abas da lista de pedidos agrupam os status pelo que a loja precisa fazer. */
export const OrdersTab = {
	ALL: 'todos',
	NEW: 'novos',
	IN_PROGRESS: 'em-preparo',
	READY: 'prontos',
	CLOSED: 'finalizados',
} as const

export type OrdersTab = (typeof OrdersTab)[keyof typeof OrdersTab]

export const ORDERS_TAB_LABELS: Record<OrdersTab, string> = {
	[OrdersTab.ALL]: 'Todos',
	[OrdersTab.NEW]: 'Novos',
	[OrdersTab.IN_PROGRESS]: 'Em preparo',
	[OrdersTab.READY]: 'Prontos',
	[OrdersTab.CLOSED]: 'Finalizados',
}

/** Status de cada aba; "todos" não filtra. */
export const ORDERS_TAB_STATUSES: Record<Exclude<OrdersTab, 'todos'>, OrderStatus[]> = {
	[OrdersTab.NEW]: [OrderStatus.AWAITING_APPROVAL],
	[OrdersTab.IN_PROGRESS]: [OrderStatus.IN_PROGRESS],
	[OrdersTab.READY]: [OrderStatus.PREPARED, OrderStatus.DELIVERED],
	[OrdersTab.CLOSED]: [
		OrderStatus.FINISHED,
		OrderStatus.REFUSED,
		OrderStatus.CANCELED_BY_CUSTOMER,
		OrderStatus.CANCELED_BY_STORE,
	],
}
