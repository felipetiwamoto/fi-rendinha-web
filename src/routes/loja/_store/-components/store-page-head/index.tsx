import type { JSX } from 'react'
import { StoreMarkComponent } from '../../../../../components/ui/store-mark/index.tsx'
import './styles.css'
import type { StorePageHeadComponentProps } from './types.ts'

const block = 'store_page_head_component'

/** Topo das páginas públicas: cada página (cardápio, serviços) tem título e texto próprios. */
export const StorePageHeadComponent = ({
	title,
	description,
	storeName,
	actions,
	children,
}: StorePageHeadComponentProps): JSX.Element => {
	return (
		<section className={block}>
			<div className={`${block}__header`}>
				{storeName && <StoreMarkComponent name={storeName} size="lg" />}
				<div className={`${block}__content`}>
					<h1 className={`${block}__title`}>{title}</h1>
					{description && <p className={`${block}__description`}>{description}</p>}
					{children}
				</div>
				{actions && <div className={`${block}__actions`}>{actions}</div>}
			</div>
		</section>
	)
}
