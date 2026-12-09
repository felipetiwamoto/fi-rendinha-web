export type OrdersPageProps = Record<string, never>

export type OrdersSearch = {
	page?: number
	/** Pedido aberto na gaveta; fica na URL para sobreviver a um recarregamento. */
	pedido?: string
}
