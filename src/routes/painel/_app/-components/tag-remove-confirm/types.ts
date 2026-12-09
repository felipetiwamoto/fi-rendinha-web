import type { Tag } from '../../../../../api/catalog/types.ts'

export type TagRemoveConfirmComponentProps = {
	/** null fecha o diálogo. */
	tag: Tag | null
	productCount: number
	onClose: () => void
}
