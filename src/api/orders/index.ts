import type { OrderAction } from '../../domain/order-status/enums.ts'
import { customerRequest, storeRequest } from '../auth/index.ts'
import type { CheckoutInput, Order, Page } from './types.ts'

export const STORE_ORDERS_PAGE_SIZE = 20

/** Painel da loja: só os pedidos da própria loja (a API filtra pelo token). */
export const storeOrdersApi = {
	list: (page: number): Promise<Page<Order>> => storeRequest('/my-store/orders', { query: { page } }),
	get: (orderId: string): Promise<Order> => storeRequest(`/my-store/orders/${orderId}`),
	act: (orderId: string, action: OrderAction): Promise<Order> =>
		storeRequest(`/my-store/orders/${orderId}/actions`, { method: 'POST', body: { action } }),
}

/** Área do cliente: só os pedidos do próprio cliente. */
export const customerOrdersApi = {
	list: (): Promise<Order[]> => customerRequest('/me/orders'),
	get: (orderId: string): Promise<Order> => customerRequest(`/me/orders/${orderId}`),
	/** A API revalida loja, modalidade e produtos e recalcula tudo: nunca usa os valores do navegador. */
	create: (input: CheckoutInput): Promise<Order> => customerRequest('/me/orders', { method: 'POST', body: input }),
	cancel: (orderId: string): Promise<Order> => customerRequest(`/me/orders/${orderId}/cancel`, { method: 'POST' }),
}
