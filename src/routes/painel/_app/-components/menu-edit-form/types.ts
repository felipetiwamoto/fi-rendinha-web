import type { Menu } from '../../../../../api/catalog/types.ts'

export type MenuEditFormValues = {
	name: string
	description: string
	active: boolean
}

export type MenuEditFormComponentProps = {
	/** null fecha o modal. */
	menu: Menu | null
	onClose: () => void
}
