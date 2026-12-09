import type { ReactNode } from 'react'

export type AuthCardLayoutComponentProps = {
	brandSuffix?: string
	/**
	 * Texto de apresentação à esquerda, sobre o papel quadriculado (telas da loja). Sem ele, o cartão
	 * fica centralizado sobre o papel e a marca vai dentro do cartão (telas do cliente).
	 */
	pitch?: ReactNode
	footer?: ReactNode
	children: ReactNode
}
