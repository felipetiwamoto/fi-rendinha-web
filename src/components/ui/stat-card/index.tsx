import type { JSX } from 'react'
import './styles.css'
import type { StatCardComponentProps } from './types.ts'

const block = 'stat_card_component'

/** Um número do dia com o nome embaixo; "highlight" chama atenção para o que espera a loja. */
export const StatCardComponent = ({ label, value, highlight }: StatCardComponentProps): JSX.Element => {
	return (
		<div className={`${block}${highlight ? ` ${block}--highlight` : ''}`}>
			<span className={`${block}__label`}>{label}</span>
			<span className={`${block}__value`}>{value}</span>
		</div>
	)
}
