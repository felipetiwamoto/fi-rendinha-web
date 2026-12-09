import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Cart, CartState } from './types.ts'

export const MAX_QUANTITY = 99

const EMPTY_CART: Cart = { lines: [], fulfillment: null }

export const useCartStore = create<CartState>()(
	persist(
		(set) => {
			const updateCart = (storeSlug: string, update: (cart: Cart) => Cart): void => {
				set((state) => ({
					carts: { ...state.carts, [storeSlug]: update(state.carts[storeSlug] ?? EMPTY_CART) },
				}))
			}

			return {
				carts: {},
				addProduct: (storeSlug, productId) =>
					updateCart(storeSlug, (cart) => {
						const existing = cart.lines.find((line) => line.productId === productId)
						if (!existing) return { ...cart, lines: [...cart.lines, { productId, quantity: 1 }] }

						const quantity = Math.min(existing.quantity + 1, MAX_QUANTITY)
						const lines = cart.lines.map((line) =>
							line.productId === productId ? { ...line, quantity } : line,
						)
						return { ...cart, lines }
					}),
				setQuantity: (storeSlug, productId, quantity) =>
					updateCart(storeSlug, (cart) => {
						const safeQuantity = Math.max(1, Math.min(Math.floor(quantity), MAX_QUANTITY))
						const lines = cart.lines.map((line) =>
							line.productId === productId ? { ...line, quantity: safeQuantity } : line,
						)
						return { ...cart, lines }
					}),
				removeProduct: (storeSlug, productId) =>
					updateCart(storeSlug, (cart) => ({
						...cart,
						lines: cart.lines.filter((line) => line.productId !== productId),
					})),
				setFulfillment: (storeSlug, fulfillment) => updateCart(storeSlug, (cart) => ({ ...cart, fulfillment })),
				clear: (storeSlug) => updateCart(storeSlug, () => EMPTY_CART),
			}
		},
		{ name: 'rendinha-carts' },
	),
)

export const useCart = (storeSlug: string): Cart => {
	return useCartStore((state) => state.carts[storeSlug] ?? EMPTY_CART)
}

export const useCartItemCount = (storeSlug: string): number => {
	return useCart(storeSlug).lines.reduce((sum, line) => sum + line.quantity, 0)
}
