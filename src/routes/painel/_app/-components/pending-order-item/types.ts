import type { Order } from '../../../../../api/orders/types.ts'
import type { OrderAction } from '../../../../../domain/order-status/enums.ts'

export type PendingOrderItemComponentProps = {
	order: Order
	onAct: (order: Order, action: OrderAction) => Promise<void>
}
