/** Status internos padronizados; os textos na tela vêm de getOrderStatusPresentation. */
export const OrderStatus = {
	AWAITING_APPROVAL: 'AWAITING_APPROVAL',
	IN_PROGRESS: 'IN_PROGRESS',
	REFUSED: 'REFUSED',
	CANCELED_BY_CUSTOMER: 'CANCELED_BY_CUSTOMER',
	CANCELED_BY_STORE: 'CANCELED_BY_STORE',
	PREPARED: 'PREPARED',
	DELIVERED: 'DELIVERED',
	FINISHED: 'FINISHED',
} as const

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus]

export const Fulfillment = {
	DINE_IN: 'DINE_IN',
	PICKUP: 'PICKUP',
	DELIVERY: 'DELIVERY',
} as const

export type Fulfillment = (typeof Fulfillment)[keyof typeof Fulfillment]

/** Quem está olhando ou agindo sobre o pedido. */
export const Viewer = {
	STORE: 'STORE',
	CUSTOMER: 'CUSTOMER',
} as const

export type Viewer = (typeof Viewer)[keyof typeof Viewer]

export const OrderAction = {
	ACCEPT: 'ACCEPT',
	REFUSE: 'REFUSE',
	MARK_PREPARED: 'MARK_PREPARED',
	CANCEL_BY_STORE: 'CANCEL_BY_STORE',
	MARK_DELIVERED: 'MARK_DELIVERED',
	FINISH: 'FINISH',
	CANCEL_BY_CUSTOMER: 'CANCEL_BY_CUSTOMER',
} as const

export type OrderAction = (typeof OrderAction)[keyof typeof OrderAction]
