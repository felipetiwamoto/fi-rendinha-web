import type { JSX } from 'react'
import './styles.css'
import type { QuantityStepperComponentProps } from './types.ts'

const block = 'quantity_stepper_component'

export const QuantityStepperComponent = ({
	value,
	max,
	itemName,
	size = 'md',
	onChange,
	onRemove,
}: QuantityStepperComponentProps): JSX.Element => {
	const canRemove = value <= 1 && Boolean(onRemove)

	const decrease = (): void => {
		if (value > 1) {
			onChange(value - 1)
			return
		}
		onRemove?.()
	}

	return (
		<div className={`${block} ${block}--${size}`} role="group" aria-label={`Quantidade de ${itemName}`}>
			<button
				type="button"
				className={`${block}__button`}
				onClick={decrease}
				disabled={value <= 1 && !onRemove}
				aria-label={canRemove ? `Tirar ${itemName}` : `Diminuir ${itemName}`}
			>
				<span aria-hidden="true">−</span>
			</button>
			<output className={`${block}__value`} aria-live="polite">
				{value}
			</output>
			<button
				type="button"
				className={`${block}__button`}
				onClick={() => onChange(value + 1)}
				disabled={value >= max}
				aria-label={`Aumentar ${itemName}`}
			>
				<span aria-hidden="true">+</span>
			</button>
		</div>
	)
}
