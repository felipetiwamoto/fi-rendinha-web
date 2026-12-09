import type { ReactNode } from 'react'

export type StorePageHeadComponentProps = {
	/** Título da página, configurado pela loja (ex.: "Doceria da Ana", "Aulas e degustações"). */
	title: string
	description: string
	/** Status, horário, endereço... o que a página quiser mostrar logo abaixo. */
	children?: ReactNode
}
