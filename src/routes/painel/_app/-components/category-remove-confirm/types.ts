import type { Category } from '../../../../../api/catalog/types.ts'

export type CategoryRemoveConfirmComponentProps = {
	/** null fecha o diálogo. */
	category: Category | null
	productCount: number
	onClose: () => void
}
