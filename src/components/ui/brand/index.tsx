import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import './styles.css'
import type { BrandComponentProps } from './types.ts'

const block = 'brand_component'

export const BrandComponent = ({ to = '/', suffix }: BrandComponentProps): JSX.Element => {
	return (
		<Link className={block} to={to}>
			<span className={`${block}__mark`} aria-hidden="true">
				R
			</span>
			<span className={`${block}__name`}>Rendinha</span>
			{suffix && <span className={`${block}__suffix`}>{suffix}</span>}
		</Link>
	)
}
