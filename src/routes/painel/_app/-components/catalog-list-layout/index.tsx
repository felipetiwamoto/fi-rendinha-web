import type { JSX } from 'react'
import './styles.css'
import type { CatalogListLayoutComponentProps } from './types.ts'

const block = 'catalog_list_layout_component'

/** Lista à esquerda e cartão de criação à direita, como em Categorias, Tags e Serviços. */
export const CatalogListLayoutComponent = ({ children, aside }: CatalogListLayoutComponentProps): JSX.Element => {
	return (
		<div className={block}>
			<div className={`${block}__content`}>{children}</div>
			<aside className={`${block}__aside`}>{aside}</aside>
		</div>
	)
}
