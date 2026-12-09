import type { Category } from '../../../../../api/catalog/types.ts'

export type CategoryEditFormComponentProps = {
	/** null fecha o modal. */
	category: Category | null
	existingNames: string[]
	onClose: () => void
}
