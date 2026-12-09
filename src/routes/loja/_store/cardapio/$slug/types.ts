import type { Product } from '../../../../../api/catalog/types.ts'

export type StorefrontPageProps = Record<string, never>

export type StorefrontSearch = {
	/** Tag escolhida no filtro; fica na URL para o link poder ser compartilhado. */
	tag?: string
}

/** Uma categoria do cardápio já filtrada pela tag escolhida. */
export type StorefrontSection = {
	id: string
	name: string
	products: Product[]
}
