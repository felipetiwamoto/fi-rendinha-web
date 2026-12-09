import type { JSX } from 'react'
import './styles.css'
import type { PageHeaderComponentProps } from './types.ts'

const block = 'page_header_component'

export const PageHeaderComponent = ({
	title,
	overline,
	titleAside,
	description,
	actions,
}: PageHeaderComponentProps): JSX.Element => {
	return (
		<header className={block}>
			<div className={`${block}__content`}>
				{overline && <p className={`${block}__overline`}>{overline}</p>}
				<div className={`${block}__heading`}>
					<h1 className={`${block}__title`}>{title}</h1>
					{titleAside}
				</div>
				{description && <p className={`${block}__description`}>{description}</p>}
			</div>
			{actions && <div className={`${block}__actions`}>{actions}</div>}
		</header>
	)
}
