import { Alert, Anchor, Button, Group, PasswordInput, Stack, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { z } from 'zod'
import { emailSchema, fieldError } from '../../../utils/form/index.ts'
import type { LoginFormComponentProps } from './types.ts'

const block = 'login_form_component'

const schema = z.object({ email: emailSchema, password: z.string().min(1, 'Informe a senha.') })

export const LoginFormComponent = ({
	defaultValues = { email: '', password: '' },
	forgotPasswordTo,
	loading,
	error,
	onSubmit,
}: LoginFormComponentProps): JSX.Element => {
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
				{error && <Alert color="red">{error}</Alert>}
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
							autoComplete="current-password"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<Group className={`${block}__links`} justify="flex-end">
					<Anchor size="sm" renderRoot={(props) => <Link to={forgotPasswordTo} {...props} />}>
						Esqueceu a senha?
					</Anchor>
				</Group>
				<Button type="submit" loading={loading} fullWidth>
					Entrar
				</Button>
			</Stack>
		</form>
	)
}
