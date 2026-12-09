import type { Product } from '../../api/catalog/types.ts'

export type CartItem = {
	product: Product
	quantity: number
	subtotalCents: number
}

/**
 * Estimativa mostrada no carrinho, sempre a partir do catálogo atual. Quem fecha o valor é o servidor
 * no checkout; aqui é só para o cliente saber quanto vai dar.
 */
export type CartTotals = {
	items: CartItem[]
	/** Produtos que estavam no carrinho mas saíram do cardápio ou foram desativados. */
	unavailableProductIds: string[]
	subtotalCents: number
	deliveryFeeCents: number
	/** Entrega escolhida e taxa ainda não calculada: o total não inclui a entrega. */
	deliveryFeePending: boolean
	totalCents: number
}
