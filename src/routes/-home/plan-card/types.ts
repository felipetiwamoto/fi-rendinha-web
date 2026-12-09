import type { ReactNode } from 'react'

export type PlanCardComponentProps = {
	name: string
	description: string
	/** Preço sem o desconto, exibido riscado. */
	originalPrice: string
	price: string
	/** "/mês" ou "/ano". */
	period: string
	/** Linha extra embaixo do preço, ex.: quanto sai por mês. */
	note?: ReactNode
	/** Selo no canto, ex.: "2 meses grátis". */
	badge?: string
	features: string[]
	actionLabel: string
	/** O plano recomendado ganha borda escura e o botão principal. */
	highlighted?: boolean
}
