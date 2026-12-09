import type { JSX } from 'react'
import './styles.css'
import type { PageHeaderComponentProps } from './types.ts'

const block = 'page_header_component'

export const PageHeaderComponent = ({ title, description, actions }: PageHeaderComponentProps): JSX.Element => {
	return (
		<header className={block}>
			<div className={`${block}__content`}>
				<h1 className={`${block}__title`}>{title}</h1>
				{description && <p className={`${block}__description`}>{description}</p>}
			</div>
			{actions && <div className={`${block}__actions`}>{actions}</div>}
		</header>
	)
}
