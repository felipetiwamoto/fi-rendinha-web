import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { BrandMarkComponent } from '../brand-mark/index.tsx'
import './styles.css'
import type { BrandComponentProps } from './types.ts'

const block = 'brand_component'

export const BrandComponent = ({ to = '/', suffix, size = 'md' }: BrandComponentProps): JSX.Element => {
	return (
		<div className={`${block} ${block}--${size}`}>
			<Link className={`${block}__link`} to={to} aria-label="Rendinha, página inicial">
				<BrandMarkComponent size={size === 'lg' ? 28 : 26} />
				<span className={`${block}__name`}>Rendinha</span>
			</Link>
			{suffix && (
				<>
					<span className={`${block}__divider`} aria-hidden="true">
						/
					</span>
					<span className={`${block}__suffix`}>{suffix}</span>
				</>
			)}
		</div>
	)
}
