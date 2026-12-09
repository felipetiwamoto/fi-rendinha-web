export type ServiceFormValues = {
	name: string
	description: string
	/** Em reais, como a pessoa digita; vira centavos ao enviar. */
	/** Centavos; null enquanto o campo está vazio. */
	price: number | null
	durationMinutes: number
	active: boolean
}

export type ServiceCreateFormComponentProps = {
	opened: boolean
	onClose: () => void
}
