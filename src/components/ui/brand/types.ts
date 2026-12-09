export type BrandComponentProps = {
	/** Para onde a marca leva ao ser clicada. */
	to?: string
	/** Complemento depois de uma barra, ex.: o nome da loja no painel. */
	suffix?: string
	/** "lg" nas telas de entrada, "md" nas barras. */
	size?: 'md' | 'lg'
}
