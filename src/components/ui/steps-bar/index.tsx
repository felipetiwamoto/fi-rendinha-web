import type { JSX } from 'react'
import './styles.css'
import type { StepsBarComponentProps } from './types.ts'

const block = 'steps_bar_component'

const getModifier = (index: number, current: number, stopped: boolean): string => {
	if (index < current) return 'done'
	if (index > current) return 'next'
	return stopped ? 'stopped' : 'current'
}

/** As etapas de um pedido numa linha: feitas, a atual em destaque e as que faltam apagadas. */
export const StepsBarComponent = ({ steps, current, stopped = false }: StepsBarComponentProps): JSX.Element => {
	const visible = stopped ? steps.slice(0, current + 1) : steps

	return (
		<ol className={block}>
			{visible.map((step, index) => {
				const modifier = getModifier(index, current, stopped)

				return (
					<li
						key={step}
						className={`${block}__item ${block}__item--${modifier}`}
						aria-current={modifier === 'current' ? 'step' : undefined}
					>
						<span className={`${block}__marker`} aria-hidden="true" />
						<span className={`${block}__label`}>{step}</span>
					</li>
				)
			})}
		</ol>
	)
}
