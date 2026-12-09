import { Alert, Anchor, Button, Group, PinInput, Stack, Text } from '@mantine/core'
import { useState, type JSX } from 'react'
import './styles.css'
import type { TwoFactorFormComponentProps } from './types.ts'

const block = 'two_factor_form_component'
const TOKEN_LENGTH = 6

export const TwoFactorFormComponent = ({
	email,
	loading,
	resending,
	error,
	onSubmit,
	onResend,
	onBack,
}: TwoFactorFormComponentProps): JSX.Element => {
	const [token, setToken] = useState<string>('')
	const complete = token.length === TOKEN_LENGTH

	return (
		<form
			className={block}
			onSubmit={(event) => {
				event.preventDefault()
				if (complete) onSubmit(token)
			}}
		>
			<Stack>
				<Text size="sm" c="dimmed">
					Enviamos um código de 6 dígitos para <strong>{email}</strong>. Ele vale por 10 minutos.
				</Text>
				{error && <Alert color="red">{error}</Alert>}
				<fieldset className={`${block}__fieldset`}>
					<legend className={`${block}__label`}>Código de verificação</legend>
					<PinInput
						classNames={{
							root: `${block}__pin`,
							pinInput: `${block}__pin_item`,
							input: `${block}__pin_input`,
						}}
						placeholder=""
						length={TOKEN_LENGTH}
						type="number"
						oneTimeCode
						ariaLabel="Dígito do código"
						autoFocus
						value={token}
						onChange={setToken}
						onComplete={onSubmit}
						error={Boolean(error)}
					/>
				</fieldset>
				<Button type="submit" size="lg" loading={loading} disabled={!complete} fullWidth>
					Confirmar
				</Button>
				<Group justify="space-between">
					<Anchor component="button" type="button" size="sm" onClick={onBack}>
						Voltar
					</Anchor>
					<Anchor component="button" type="button" size="sm" onClick={onResend} disabled={resending}>
						{resending ? 'Reenviando...' : 'Reenviar código'}
					</Anchor>
				</Group>
			</Stack>
		</form>
	)
}
