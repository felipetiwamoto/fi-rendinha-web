import type { Category, Tag } from '../../../../../api/catalog/types.ts'

export type ProductCreateFormValues = {
	name: string
	description: string
	/** Em reais, como a pessoa digita; vira centavos ao enviar. */
	/** Centavos; null enquanto o campo está vazio. */
	price: number | null
	categoryIds: string[]
	tagIds: string[]
	active: boolean
}

export type ProductCreateFormComponentProps = {
	opened: boolean
	categories: Category[]
	tags: Tag[]
	onClose: () => void
}
