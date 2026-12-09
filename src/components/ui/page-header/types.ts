import type { ReactNode } from 'react'

export type PageHeaderComponentProps = {
	title: string
	/** Linha pequena acima do título, ex.: a data de hoje. */
	overline?: ReactNode
	/** Ao lado do título, ex.: o selo da situação. */
	titleAside?: ReactNode
	description?: ReactNode
	/** Botões alinhados à direita (ex.: "Novo produto"). */
	actions?: ReactNode
}
