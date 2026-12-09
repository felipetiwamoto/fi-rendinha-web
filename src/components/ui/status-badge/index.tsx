import type { JSX } from 'react'
import './styles.css'
import type { StatusBadgeComponentProps } from './types.ts'

const block = 'status_badge_component'

/** Selo do status; o texto já vem contextualizado (quem vê e modalidade) do domain. */
export const StatusBadgeComponent = ({ label, tone }: StatusBadgeComponentProps): JSX.Element => {
	return <span className={`${block} ${block}--${tone}`}>{label}</span>
}
