export type QuantityStepperComponentProps = {
	value: number
	max: number
	/** Nome do item, para os leitores de tela dizerem "Diminuir Bolo de pote". */
	itemName: string
	/** "sm" no resumo lateral do carrinho. */
	size?: 'sm' | 'md'
	onChange: (quantity: number) => void
	/** Chamado ao diminuir abaixo de 1. Sem ele, o botão de menos para em 1. */
	onRemove?: () => void
}
