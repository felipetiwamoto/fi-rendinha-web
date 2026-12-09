import { NumberInput } from '@mantine/core'
import { useState, type JSX } from 'react'
import { centsToReais, reaisToCents } from '../../../domain/money/index.ts'
import { InputAddonComponent } from '../input-addon/index.tsx'
import './styles.css'
import type { MoneyInputComponentProps } from './types.ts'

const block = 'money_input_component'

/**
 * O NumberInput do Mantine devolve texto em vez de número quando o valor termina em zero ("25.00")
 * ou em vírgula ("25,"). Aqui o texto é convertido em centavos sem perder o que a pessoa digitou.
 */
const toCents = (value: string | number): number | null => {
	if (value === '') return null

	const reais = typeof value === 'number' ? value : Number.parseFloat(value)
	return Number.isFinite(reais) ? reaisToCents(reais) : null
}

const toDisplay = (cents: number | null): string | number => {
	return cents === null ? '' : centsToReais(cents)
}

/** Campo de dinheiro em reais ("R$ 25,00") que conversa em centavos. Zero é um valor válido. */
export const MoneyInputComponent = ({
	value,
	onChange,
	className,
	...props
}: MoneyInputComponentProps): JSX.Element => {
	const [display, setDisplay] = useState<string | number>(toDisplay(value))
	const [lastValue, setLastValue] = useState<number | null>(value)

	// o valor mudou por fora (formulário resetado, outro item aberto): mostra o novo
	if (value !== lastValue) {
		setLastValue(value)
		if (toCents(display) !== value) setDisplay(toDisplay(value))
	}

	const change = (next: string | number): void => {
		const cents = toCents(next)
		setDisplay(next)
		setLastValue(cents)
		onChange(cents)
	}

	return (
		<NumberInput
			className={className ? `${block} ${className}` : block}
			leftSection={<InputAddonComponent>R$</InputAddonComponent>}
			leftSectionWidth={46}
			classNames={{ input: `${block}__input` }}
			decimalSeparator=","
			thousandSeparator="."
			decimalScale={2}
			fixedDecimalScale
			min={0}
			allowNegative={false}
			hideControls
			inputMode="decimal"
			{...props}
			value={display}
			onChange={change}
		/>
	)
}
