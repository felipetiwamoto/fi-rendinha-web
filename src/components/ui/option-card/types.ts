import type { ReactNode } from 'react'

export type OptionCardComponentProps = {
	title: ReactNode
	description?: ReactNode
	/** À direita, ex.: preço e duração do serviço. */
	aside?: ReactNode
	selected: boolean
	disabled?: boolean
	/** Menos respiro, para três opções lado a lado. */
	compact?: boolean
	onSelect: () => void
}
