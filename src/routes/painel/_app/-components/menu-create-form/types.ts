import type { Menu } from '../../../../../api/catalog/types.ts'

export type MenuCreateFormValues = {
	name: string
	description: string
	active: boolean
}

export type MenuCreateFormComponentProps = {
	opened: boolean
	/** Depois de criar, a página leva direto para a escolha de produtos. */
	onCreated: (menu: Menu) => void
	onClose: () => void
}
