import { Alert, Button, Group, PasswordInput, Stack } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import type { JSX } from 'react'
import { z } from 'zod'
import { fieldError, passwordSchema } from '../../../utils/form/index.ts'
import type { RedefinePasswordFormComponentProps } from './types.ts'

const block = 'redefine_password_form_component'

const schema = z
	.object({ newPassword: passwordSchema, confirmPassword: z.string() })
	.refine((value) => value.newPassword === value.confirmPassword, {
		message: 'As senhas não conferem.',
		path: ['confirmPassword'],
	})

export const RedefinePasswordFormComponent = ({
	loading,
	error,
	onSubmit,
	onBack,
}: RedefinePasswordFormComponentProps): JSX.Element => {
	const form = useForm({
		defaultValues: { newPassword: '', confirmPassword: '' },
		validators: { onChange: schema },
		onSubmit: ({ value }) => onSubmit({ newPassword: value.newPassword }),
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
				<form.Field name="newPassword">
					{(field) => (
						<PasswordInput
							label="Nova senha"
							description="Pelo menos 8 caracteres."
							autoComplete="new-password"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<form.Field name="confirmPassword">
					{(field) => (
						<PasswordInput
							label="Confirme a nova senha"
							autoComplete="new-password"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<Group grow>
					<Button variant="default" onClick={onBack}>
						Voltar
					</Button>
					<Button type="submit" loading={loading}>
						Continuar
					</Button>
				</Group>
			</Stack>
		</form>
	)
}
