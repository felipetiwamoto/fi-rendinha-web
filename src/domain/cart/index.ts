import type { Product } from '../../api/catalog/types.ts'
import type { CartLine } from '../../api/orders/types.ts'
import { Fulfillment } from '../order-status/enums.ts'
import type { CartItem, CartTotals } from './types.ts'

export const calculateCart = (
	lines: CartLine[],
	products: Product[],
	fulfillment: Fulfillment | null,
	/** null: entrega escolhida, mas a taxa ainda depende do endereço. */
	deliveryFeeCents: number | null,
): CartTotals => {
	const items: CartItem[] = []
	const unavailableProductIds: string[] = []

	for (const line of lines) {
		const product = products.find((item) => item.id === line.productId)
		if (!product) {
			unavailableProductIds.push(line.productId)
			continue
		}
		items.push({ product, quantity: line.quantity, subtotalCents: product.priceCents * line.quantity })
	}

	const subtotalCents = items.reduce((sum, item) => sum + item.subtotalCents, 0)
	const isDelivery = fulfillment === Fulfillment.DELIVERY
	const fee = isDelivery ? (deliveryFeeCents ?? 0) : 0
	return {
		items,
		unavailableProductIds,
		subtotalCents,
		deliveryFeeCents: fee,
		deliveryFeePending: isDelivery && deliveryFeeCents === null,
		totalCents: subtotalCents + fee,
	}
}
