export type TagCreateFormComponentProps = {
	opened: boolean
	/** Nomes já usados, em minúsculas, para evitar duas tags iguais. */
	existingNames: string[]
	onClose: () => void
}
