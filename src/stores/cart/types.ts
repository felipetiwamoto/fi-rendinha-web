import type { CartLine } from '../../api/orders/types.ts'
import type { Fulfillment } from '../../domain/order-status/enums.ts'

export type Cart = {
	lines: CartLine[]
	fulfillment: Fulfillment | null
}

/**
 * Carrinho por loja (chave: slug), salvo no navegador e sem nenhum vínculo com o usuário:
 * quem não está logado monta o carrinho, e ele continua lá depois do login.
 * Guarda só produto e quantidade; preço e nome vêm sempre do catálogo atual.
 */
export type CartState = {
	carts: Record<string, Cart>
	addProduct: (storeSlug: string, productId: string) => void
	setQuantity: (storeSlug: string, productId: string, quantity: number) => void
	removeProduct: (storeSlug: string, productId: string) => void
	setFulfillment: (storeSlug: string, fulfillment: Fulfillment) => void
	clear: (storeSlug: string) => void
}
