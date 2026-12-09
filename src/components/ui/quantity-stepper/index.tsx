import { ActionIcon } from '@mantine/core'
import type { JSX } from 'react'
import './styles.css'
import type { QuantityStepperComponentProps } from './types.ts'

const block = 'quantity_stepper_component'

export const QuantityStepperComponent = ({
	value,
	max,
	itemName,
	onChange,
	onRemove,
}: QuantityStepperComponentProps): JSX.Element => {
	const decrease = (): void => {
		if (value > 1) {
			onChange(value - 1)
			return
		}
		onRemove?.()
	}

	return (
		<div className={block} role="group" aria-label={`Quantidade de ${itemName}`}>
			<ActionIcon
				variant="default"
				size="lg"
				onClick={decrease}
				disabled={value <= 1 && !onRemove}
				aria-label={value <= 1 && onRemove ? `Tirar ${itemName}` : `Diminuir ${itemName}`}
			>
				<span aria-hidden="true">−</span>
			</ActionIcon>
			<output className={`${block}__value num`} aria-live="polite">
				{value}
			</output>
			<ActionIcon
				variant="default"
				size="lg"
				onClick={() => onChange(value + 1)}
				disabled={value >= max}
				aria-label={`Aumentar ${itemName}`}
			>
				<span aria-hidden="true">+</span>
			</ActionIcon>
		</div>
	)
}
