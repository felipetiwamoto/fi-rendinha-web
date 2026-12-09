import type { JSX } from 'react'
import type { BrandMarkComponentProps } from './types.ts'

const block = 'brand_mark_component'

/** O "R" da Rendinha num quadrado tangerina. A cor é fixa: a marca não muda no modo escuro. */
export const BrandMarkComponent = ({ size = 28 }: BrandMarkComponentProps): JSX.Element => {
	return (
		<svg className={block} width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
			<rect x="1" y="1" width="26" height="26" rx="7" fill="#F47B3E" stroke="#1B1917" strokeWidth="1.5" />
			<path
				d="M8 19V9h6.5a3.5 3.5 0 0 1 0 7H8m6.5 0L19 19"
				fill="none"
				stroke="#1B1917"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	)
}
