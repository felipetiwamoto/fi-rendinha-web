import type { Menu } from '../../../../../api/catalog/types.ts'

export type MenuRemoveConfirmComponentProps = {
	/** null fecha o diálogo. */
	menu: Menu | null
	onClose: () => void
}
