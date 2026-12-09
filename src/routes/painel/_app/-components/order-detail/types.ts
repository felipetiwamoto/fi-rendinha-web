import type { Order } from '../../../../../api/orders/types.ts'
import type { OrderAction } from '../../../../../domain/order-status/enums.ts'

export type OrderDetailComponentProps = {
	order: Order | null
	onAct: (order: Order, action: OrderAction) => Promise<unknown>
	onClose: () => void
}

export type OrderDetailContentComponentProps = {
	order: Order
	onAct: (order: Order, action: OrderAction) => Promise<unknown>
}
