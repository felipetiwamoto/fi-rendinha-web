import type { Category, Product, Tag } from '../../../../../api/catalog/types.ts'

export type ProductTableComponentProps = {
	products: Product[]
	categories: Category[]
	tags: Tag[]
	onEdit: (product: Product) => void
	onRemove: (product: Product) => void
}
