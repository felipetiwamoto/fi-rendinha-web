import type { Category, Product } from '../../../../../api/catalog/types.ts'

export type ProductPickerColumnComponentProps = {
	title: string
	description: string
	products: Product[]
	categories: Category[]
	actionLabel: string
	bulkActionLabel: string
	emptyText: string
	busy: boolean
	/** added: produtos do cardápio (esquerda); available: produtos que podem entrar (direita). */
	tone: 'added' | 'available'
	onAction: (productIds: string[]) => void
}
