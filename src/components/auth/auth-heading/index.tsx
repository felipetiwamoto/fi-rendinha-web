import type { JSX } from 'react'
import './styles.css'
import type { AuthHeadingComponentProps } from './types.ts'

const block = 'auth_heading_component'

export const AuthHeadingComponent = ({ title, subtitle }: AuthHeadingComponentProps): JSX.Element => {
	return (
		<header className={block}>
			<h1 className={`${block}__title`}>{title}</h1>
			{subtitle && <p className={`${block}__subtitle`}>{subtitle}</p>}
		</header>
	)
}
