import type { TextInputProps } from '@mantine/core'

export type PhoneInputComponentProps = Omit<TextInputProps, 'value' | 'onChange' | 'type'> & {
	/** Telefone com ou sem máscara; o campo sempre mostra "(00) 00000-0000". */
	value: string
	/** Recebe só os números. */
	onChange: (digits: string) => void
}
