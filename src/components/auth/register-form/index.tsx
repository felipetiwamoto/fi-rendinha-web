import { Alert, Button, PasswordInput, Stack, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import type { JSX } from 'react'
import { z } from 'zod'
import { emailSchema, fieldError, passwordSchema, personNameSchema } from '../../../utils/form/index.ts'
import type { RegisterFormComponentProps } from './types.ts'

const block = 'register_form_component'

const schema = z.object({ name: personNameSchema, email: emailSchema, password: passwordSchema })

export const RegisterFormComponent = ({
	defaultValues = { name: '', email: '', password: '' },
	nameLabel,
	loading,
	error,
	onSubmit,
}: RegisterFormComponentProps): JSX.Element => {
	const form = useForm({
		defaultValues,
		validators: { onChange: schema },
		onSubmit: ({ value }) => onSubmit({ ...value, name: value.name.trim() }),
	})

	return (
		<form
			className={block}
			onSubmit={(event) => {
				event.preventDefault()
				void form.handleSubmit()
			}}
		>
			<Stack>
				{error && <Alert color="red">{error}</Alert>}
				<form.Field name="name">
					{(field) => (
						<TextInput
							label={nameLabel}
							autoComplete="name"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<form.Field name="email">
					{(field) => (
						<TextInput
							label="E-mail"
							type="email"
							autoComplete="email"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<form.Field name="password">
					{(field) => (
						<PasswordInput
							label="Senha"
							description="Pelo menos 8 caracteres."
							autoComplete="new-password"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<Button type="submit" loading={loading} fullWidth>
					Criar conta
				</Button>
			</Stack>
		</form>
	)
}
