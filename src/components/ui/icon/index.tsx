import type { JSX } from 'react'
import { ICON_PATHS } from './enums.ts'
import type { IconComponentProps } from './types.ts'

const block = 'icon_component'

/** Ícones de traço do design. Sempre decorativos: o texto ao lado (ou o aria-label do botão) diz o que é. */
export const IconComponent = ({ name, size = 18 }: IconComponentProps): JSX.Element => {
	return (
		<svg
			className={block}
			width={size}
			height={size}
			viewBox="0 0 24 24"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{ICON_PATHS[name].map((path) => (
				<path key={path} d={path} />
			))}
		</svg>
	)
}
