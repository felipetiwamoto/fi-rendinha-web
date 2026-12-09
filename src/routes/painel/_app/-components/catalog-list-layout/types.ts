import type { ReactNode } from 'react'

export type CatalogListLayoutComponentProps = {
	/** A lista, num cartão. */
	children: ReactNode
	/** O cartão de criação, à direita (embaixo no celular). */
	aside: ReactNode
}
