import type { JSX } from 'react'
import './styles.css'
import type { StorePageHeadComponentProps } from './types.ts'

const block = 'store_page_head_component'

/** Topo das páginas públicas: cada página (cardápio, serviços) tem título e texto próprios. */
export const StorePageHeadComponent = ({ title, description, children }: StorePageHeadComponentProps): JSX.Element => {
	return (
		<section className={block}>
			<h1 className={`${block}__title`}>{title}</h1>
			{description && <p className={`${block}__description`}>{description}</p>}
			{children}
		</section>
	)
}
