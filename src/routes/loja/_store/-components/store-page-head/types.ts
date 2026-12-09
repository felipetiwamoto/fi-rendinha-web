import type { ReactNode } from 'react'

export type StorePageHeadComponentProps = {
	/** Título da página, configurado pela loja (ex.: "Doceria da Ana", "Aulas e degustações"). */
	title: string
	description: string
	/** Nome da loja: vira o quadrado com as iniciais ao lado do título. */
	storeName?: string
	/** Botões à direita, ex.: WhatsApp da loja. */
	actions?: ReactNode
	/** Status, horário, endereço... o que a página quiser mostrar logo abaixo. */
	children?: ReactNode
}
