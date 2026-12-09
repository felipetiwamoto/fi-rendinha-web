import type { JSX } from 'react'
import { getInitials } from '../../../utils/format/index.ts'
import './styles.css'
import type { StoreMarkComponentProps } from './types.ts'

const block = 'store_mark_component'

/** As iniciais da loja num quadrado tangerina: a vitrine não usa foto. */
export const StoreMarkComponent = ({ name, size = 'md' }: StoreMarkComponentProps): JSX.Element => {
	return (
		<span className={`${block} ${block}--${size}`} aria-hidden="true">
			{getInitials(name)}
		</span>
	)
}
