import type { Fulfillment, OrderStatus, Viewer } from '../../domain/order-status/enums.ts'

export type DeliveryAddress = {
	/** CEP, só os 8 dígitos. */
	postalCode: string
	street: string
	number: string
	complement: string
	district: string
	city: string
	/** Sigla da UF, ex.: SP. */
	state: string
}

/** Cópia do produto no momento da compra: mudanças no cadastro não alteram o pedido. */
export type OrderItem = {
	productId: string
	name: string
	description: string
	unitPriceCents: number
	quantity: number
	subtotalCents: number
}

/** Cópia do cliente no momento da compra. */
export type OrderCustomer = {
	id: string
	name: string
	phone: string
}

export type StatusEvent<TStatus extends string> = {
	status: TStatus
	actor: Viewer
	actorName: string
	createdAt: string
}

export type Order = {
	id: string
	/** Sequencial por loja, é o número que cliente e loja falam no WhatsApp. */
	number: number
	storeId: string
	storeName: string
	storeSlug: string
	storePhone: string
	customer: OrderCustomer
	fulfillment: Fulfillment
	deliveryAddress: DeliveryAddress | null
	items: OrderItem[]
	subtotalCents: number
	deliveryFeeCents: number
	/** Distância estimada usada no cálculo da taxa; null fora da entrega. */
	deliveryDistanceKm: number | null
	totalCents: number
	status: OrderStatus
	createdAt: string
	history: StatusEvent<OrderStatus>[]
}

export type Page<T> = {
	items: T[]
	page: number
	pageSize: number
	total: number
	totalPages: number
}

export type CartLine = {
	productId: string
	quantity: number
}

/** O cliente manda só o que escolheu; preços, nomes e totais o servidor busca e calcula. */
export type CheckoutInput = {
	storeSlug: string
	fulfillment: Fulfillment
	items: CartLine[]
	customerPhone: string
	deliveryAddress: DeliveryAddress | null
}
