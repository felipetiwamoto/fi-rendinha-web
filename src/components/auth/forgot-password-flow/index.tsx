import { Anchor, Text } from '@mantine/core'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { TokenContext } from '../../../api/auth/enums.ts'
import { authApi } from '../../../api/auth/index.ts'
import { resendCodeCallbacks } from '../../../utils/notifications/index.ts'
import { AuthHeadingComponent } from '../auth-heading/index.tsx'
import { AUTH_ROUTES } from '../auth-routes.ts'
import { AuthStep } from '../enums.ts'
import { ForgotPasswordFormComponent } from '../forgot-password-form/index.tsx'
import { RedefinePasswordFormComponent } from '../redefine-password-form/index.tsx'
import { TwoFactorFormComponent } from '../two-factor-form/index.tsx'
import type { ForgotPasswordFlowComponentProps, ForgotPasswordStepTitle } from './types.ts'

const block = 'forgot_password_flow_component'

const TITLES: Record<AuthStep, ForgotPasswordStepTitle> = {
	[AuthStep.FORM]: { title: 'Esqueceu a senha?', subtitle: 'Informe o e-mail da conta para redefinir' },
	[AuthStep.NEW_PASSWORD]: { title: 'Nova senha', subtitle: 'Escolha a nova senha' },
	[AuthStep.CODE]: { title: 'Verifique seu e-mail' },
}

/** Aqui o código por e-mail é sempre exigido, mesmo com o 2FA desligado: é a prova de que o e-mail é seu. */
export const ForgotPasswordFlowComponent = ({
	accountType,
	onSuccess,
}: ForgotPasswordFlowComponentProps): JSX.Element => {
	const [step, setStep] = useState<AuthStep>(AuthStep.FORM)
	const [email, setEmail] = useState<string>('')
	const [newPassword, setNewPassword] = useState<string>('')

	const routes = AUTH_ROUTES[accountType]
	const api = authApi[accountType]

	const sendCode = useMutation({
		mutationFn: () => api.twoFactorInit({ email, tokenContext: TokenContext.FORGOT_PASSWORD }),
	})

	const redefine = useMutation({
		mutationFn: async (token: string) => {
			await api.twoFactorVerify({ email, tokenContext: TokenContext.FORGOT_PASSWORD, token })
			return api.forgotPassword({ email, token, newPassword })
		},
		onSuccess,
	})

	const submitNewPassword = (password: string): void => {
		setNewPassword(password)
		redefine.reset()
		sendCode.mutate(undefined, { onSuccess: () => setStep(AuthStep.CODE) })
	}

	const resend = (): void => sendCode.mutate(undefined, resendCodeCallbacks)

	const { title, subtitle } = TITLES[step]

	return (
		<div className={block}>
			<AuthHeadingComponent title={title} subtitle={subtitle} />

			{step === AuthStep.FORM && (
				<ForgotPasswordFormComponent
					defaultValues={{ email }}
					onSubmit={(values) => {
						setEmail(values.email)
						setStep(AuthStep.NEW_PASSWORD)
					}}
				/>
			)}

			{step === AuthStep.NEW_PASSWORD && (
				<RedefinePasswordFormComponent
					loading={sendCode.isPending}
					error={sendCode.error?.message}
					onSubmit={(values) => submitNewPassword(values.newPassword)}
					onBack={() => setStep(AuthStep.FORM)}
				/>
			)}

			{step === AuthStep.CODE && (
				<TwoFactorFormComponent
					email={email}
					loading={redefine.isPending}
					resending={sendCode.isPending}
					error={redefine.error?.message}
					onSubmit={(token) => redefine.mutate(token)}
					onResend={resend}
					onBack={() => setStep(AuthStep.NEW_PASSWORD)}
				/>
			)}

			{step === AuthStep.FORM && (
				<Text className={`${block}__footer`} size="sm" ta="center" mt="lg">
					Lembrou a senha?{' '}
					<Anchor renderRoot={(props) => <Link to={routes.login} {...props} />}>Entrar</Anchor>
				</Text>
			)}
		</div>
	)
}
