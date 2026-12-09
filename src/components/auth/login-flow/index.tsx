import { Anchor, Text } from '@mantine/core'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { TokenContext } from '../../../api/auth/enums.ts'
import { authApi, isTwoFactorEnabled } from '../../../api/auth/index.ts'
import type { TokenPair } from '../../../api/auth/types.ts'
import { ApiError } from '../../../api/http/index.ts'
import { useSessionStore } from '../../../stores/session/index.ts'
import { resendCodeCallbacks } from '../../../utils/notifications/index.ts'
import { AuthHeadingComponent } from '../auth-heading/index.tsx'
import { AUTH_ROUTES } from '../auth-routes.ts'
import { AuthStep } from '../enums.ts'
import { LoginFormComponent } from '../login-form/index.tsx'
import type { LoginFormValues } from '../login-form/types.ts'
import { TwoFactorFormComponent } from '../two-factor-form/index.tsx'
import type { LoginFlowComponentProps } from './types.ts'

const block = 'login_flow_component'

/** Com 2FA a senha errada gasta o código: o erro volta para o primeiro passo. */
const getWrongPasswordMessage = (error: Error | null): string | undefined => {
	if (!(error instanceof ApiError)) return undefined
	if (error.code !== 'Invalid credentials') return undefined
	return error.message
}

export const LoginFlowComponent = ({ accountType, subtitle, onSuccess }: LoginFlowComponentProps): JSX.Element => {
	const [step, setStep] = useState<AuthStep>(AuthStep.FORM)
	const [credentials, setCredentials] = useState<LoginFormValues>({ email: '', password: '' })
	const startSession = useSessionStore((state) => state.start)

	const routes = AUTH_ROUTES[accountType]
	const api = authApi[accountType]

	const sendCode = useMutation({
		mutationFn: (email: string) => api.twoFactorInit({ email, tokenContext: TokenContext.LOGIN }),
	})

	const login = useMutation({
		mutationFn: async (token?: string): Promise<TokenPair> => {
			if (token) await api.twoFactorVerify({ email: credentials.email, tokenContext: TokenContext.LOGIN, token })
			return api.login({ ...credentials, token })
		},
		onSuccess: (tokens) => {
			startSession(accountType, tokens)
			onSuccess()
		},
		onError: (error) => {
			if (getWrongPasswordMessage(error)) setStep(AuthStep.FORM)
		},
	})

	const submitCredentials = (values: LoginFormValues): void => {
		setCredentials(values)
		login.reset()

		if (!isTwoFactorEnabled) {
			login.mutate(undefined)
			return
		}
		sendCode.mutate(values.email, { onSuccess: () => setStep(AuthStep.CODE) })
	}

	const resend = (): void => sendCode.mutate(credentials.email, resendCodeCallbacks)

	const formError = isTwoFactorEnabled
		? (sendCode.error?.message ?? getWrongPasswordMessage(login.error))
		: login.error?.message

	return (
		<div className={block}>
			<AuthHeadingComponent
				title={step === AuthStep.CODE ? 'Verifique seu e-mail' : 'Entrar'}
				subtitle={step === AuthStep.FORM ? subtitle : undefined}
			/>

			{step === AuthStep.FORM && (
				<LoginFormComponent
					defaultValues={credentials}
					forgotPasswordTo={routes.forgotPassword}
					loading={sendCode.isPending || login.isPending}
					error={formError}
					onSubmit={submitCredentials}
				/>
			)}

			{step === AuthStep.CODE && (
				<TwoFactorFormComponent
					email={credentials.email}
					loading={login.isPending}
					resending={sendCode.isPending}
					error={login.error?.message}
					onSubmit={(token) => login.mutate(token)}
					onResend={resend}
					onBack={() => setStep(AuthStep.FORM)}
				/>
			)}

			{step === AuthStep.FORM && (
				<Text className={`${block}__footer`} size="sm" ta="center" mt="lg">
					Ainda não tem conta?{' '}
					<Anchor renderRoot={(props) => <Link to={routes.register} {...props} />}>Criar conta</Anchor>
				</Text>
			)}
		</div>
	)
}
