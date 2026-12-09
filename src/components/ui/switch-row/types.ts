import type { ReactNode } from 'react'

export type SwitchRowComponentProps = {
	title: string
	description?: ReactNode
	checked: boolean
	disabled?: boolean
	/** "card" vira um cartão sozinho; "boxed" é o quadro bege dentro de um formulário; "plain" é só a linha. */
	variant?: 'plain' | 'boxed' | 'card'
	onChange: (checked: boolean) => void
}
