import type { NumberInputProps } from '@mantine/core'

export type MoneyInputComponentProps = Omit<NumberInputProps, 'value' | 'onChange'> & {
	/** Valor em centavos; null quando o campo está vazio. */
	value: number | null
	onChange: (cents: number | null) => void
}
