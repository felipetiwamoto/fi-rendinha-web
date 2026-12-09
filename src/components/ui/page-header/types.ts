import type { ReactNode } from 'react'

export type PageHeaderComponentProps = {
	title: string
	description?: ReactNode
	/** Botões alinhados à direita (ex.: "Novo produto"). */
	actions?: ReactNode
}
