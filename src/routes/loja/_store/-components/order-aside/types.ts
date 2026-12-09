import type { CartTotals } from '../../../../../domain/cart/types.ts'

export type OrderAsideComponentProps = {
	slug: string
	totals: CartTotals
	/** Loja fechada: dá para montar o carrinho, mas não para seguir. */
	isOpen: boolean
	onChangeQuantity: (productId: string, quantity: number) => void
	onRemove: (productId: string) => void
}
