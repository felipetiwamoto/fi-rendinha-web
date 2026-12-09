import { Switch } from '@mantine/core'
import { useId, type JSX } from 'react'
import './styles.css'
import type { SwitchRowComponentProps } from './types.ts'

const block = 'switch_row_component'

/** Título e explicação à esquerda, o interruptor à direita. */
export const SwitchRowComponent = ({
	title,
	description,
	checked,
	disabled,
	variant = 'plain',
	onChange,
}: SwitchRowComponentProps): JSX.Element => {
	const titleId = useId()

	return (
		<div className={`${block} ${block}--${variant}`}>
			<div className={`${block}__content`}>
				{variant === 'card' ? (
					<h2 id={titleId} className={`${block}__title ${block}__title--large`}>
						{title}
					</h2>
				) : (
					<span id={titleId} className={`${block}__title`}>
						{title}
					</span>
				)}
				{description && <p className={`${block}__description`}>{description}</p>}
			</div>
			<Switch
				checked={checked}
				disabled={disabled}
				aria-labelledby={titleId}
				onChange={(event) => onChange(event.currentTarget.checked)}
			/>
		</div>
	)
}
