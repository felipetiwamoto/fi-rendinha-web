import type { ProductStatusFilter } from './enums.ts'

export type ProductsPageProps = Record<string, never>

/** Busca, filtro e página ficam na URL: recarregar ou compartilhar o link mantém a tela. */
export type ProductsSearch = {
	q?: string
	status?: ProductStatusFilter
	page?: number
}
