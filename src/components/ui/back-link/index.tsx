import { Link, type LinkProps } from '@tanstack/react-router'
import type { JSX } from 'react'
import './styles.css'
import type { BackLinkComponentProps } from './types.ts'

const block = 'back_link_component'

/** "← Pedidos": volta para a lista de onde a tela veio. */
export const BackLinkComponent = ({ label, ...linkProps }: BackLinkComponentProps & LinkProps): JSX.Element => {
	return (
		<Link className={block} {...linkProps}>
			<span aria-hidden="true">← </span>
			{label}
		</Link>
	)
}
