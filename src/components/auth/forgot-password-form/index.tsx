import { Button, Stack, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import type { JSX } from 'react'
import { z } from 'zod'
import { emailSchema, fieldError } from '../../../utils/form/index.ts'
import type { ForgotPasswordFormComponentProps } from './types.ts'

const block = 'forgot_password_form_component'

const schema = z.object({ email: emailSchema })

export const ForgotPasswordFormComponent = ({
	defaultValues = { email: '' },
	onSubmit,
}: ForgotPasswordFormComponentProps): JSX.Element => {
	const form = useForm({ defaultValues, validators: { onChange: schema }, onSubmit: ({ value }) => onSubmit(value) })

	return (
		<form
			className={block}
			onSubmit={(event) => {
				event.preventDefault()
				void form.handleSubmit()
			}}
		>
			<Stack>
				<form.Field name="email">
					{(field) => (
						<TextInput
							label="E-mail da conta"
							type="email"
							autoComplete="email"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<Button type="submit" fullWidth>
					Continuar
				</Button>
			</Stack>
		</form>
	)
}
