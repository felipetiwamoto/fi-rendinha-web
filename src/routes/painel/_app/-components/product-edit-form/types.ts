import type { Category, Product, Tag } from '../../../../../api/catalog/types.ts'

export type ProductEditFormComponentProps = {
	/** null fecha o modal. */
	product: Product | null
	categories: Category[]
	tags: Tag[]
	onClose: () => void
}
