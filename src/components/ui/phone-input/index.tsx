import { TextInput } from '@mantine/core'
import type { JSX } from 'react'
import { maskPhone } from '../../../utils/format/index.ts'
import type { PhoneInputComponentProps } from './types.ts'

/** Campo de telefone com DDD e máscara "(00) 00000-0000". */
export const PhoneInputComponent = ({ value, onChange, ...props }: PhoneInputComponentProps): JSX.Element => {
	return (
		<TextInput
			{...props}
			type="tel"
			inputMode="tel"
			autoComplete="tel"
			placeholder="(00) 00000-0000"
			value={maskPhone(value)}
			onChange={(event) => onChange(event.currentTarget.value.replace(/\D/g, '').slice(0, 11))}
		/>
	)
}
