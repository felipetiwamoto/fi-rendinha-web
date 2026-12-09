export type CategoryCreateFormComponentProps = {
	opened: boolean
	/** Nomes já usados, em minúsculas, para evitar duas categorias iguais. */
	existingNames: string[]
	onClose: () => void
}
