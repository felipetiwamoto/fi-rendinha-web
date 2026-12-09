import type { Tag } from '../../../../../api/catalog/types.ts'

export type TagEditFormComponentProps = {
	/** null fecha o modal. */
	tag: Tag | null
	existingNames: string[]
	onClose: () => void
}
