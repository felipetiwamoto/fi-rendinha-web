import type { CartTotals } from '../../../../../domain/cart/types.ts'

export type OrderAsideComponentProps = {
	slug: string
	totals: CartTotals
	/** Loja fechada: dá para montar o carrinho, mas não para seguir. */
	isOpen: boolean
	/** Modalidade escolhida em "Como receber", ex.: "Retirada"; sem escolha, não aparece. */
	fulfillmentLabel?: string
	onChangeQuantity: (productId: string, quantity: number) => void
	onRemove: (productId: string) => void
}
