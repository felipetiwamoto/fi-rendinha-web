export type ServiceFormValues = {
	name: string
	description: string
	/** Centavos; null enquanto o campo está vazio. */
	price: number | null
	durationMinutes: number
	active: boolean
}

/** O cartão não recebe props: cria e limpa sozinho. */
export type ServiceCreateFormComponentProps = Record<string, never>
