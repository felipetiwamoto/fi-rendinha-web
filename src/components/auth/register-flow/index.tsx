import { Anchor, Text } from '@mantine/core'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { TokenContext } from '../../../api/auth/enums.ts'
import { authApi, isTwoFactorEnabled } from '../../../api/auth/index.ts'
import type { RegisterResponse } from '../../../api/auth/types.ts'
import { resendCodeCallbacks } from '../../../utils/notifications/index.ts'
import { AuthHeadingComponent } from '../auth-heading/index.tsx'
import { AUTH_ROUTES } from '../auth-routes.ts'
import { AuthStep } from '../enums.ts'
import { RegisterFormComponent } from '../register-form/index.tsx'
import type { RegisterFormValues } from '../register-form/types.ts'
import { TwoFactorFormComponent } from '../two-factor-form/index.tsx'
import type { RegisterFlowComponentProps } from './types.ts'

const block = 'register_flow_component'

export const RegisterFlowComponent = ({
	accountType,
	subtitle,
	nameLabel,
	onSuccess,
}: RegisterFlowComponentProps): JSX.Element => {
	const [step, setStep] = useState<AuthStep>(AuthStep.FORM)
	const [values, setValues] = useState<RegisterFormValues>({ name: '', email: '', password: '' })

	const routes = AUTH_ROUTES[accountType]
	const api = authApi[accountType]

	const sendCode = useMutation({
		mutationFn: (email: string) => api.twoFactorInit({ email, tokenContext: TokenContext.REGISTER }),
	})

	const register = useMutation({
		mutationFn: async (token?: string): Promise<RegisterResponse> => {
			if (token) await api.twoFactorVerify({ email: values.email, tokenContext: TokenContext.REGISTER, token })
			return api.register({ ...values, token })
		},
		onSuccess,
	})

	const submitForm = (formValues: RegisterFormValues): void => {
		setValues(formValues)
		register.reset()

		if (!isTwoFactorEnabled) {
			register.mutate(undefined)
			return
		}
		sendCode.mutate(formValues.email, { onSuccess: () => setStep(AuthStep.CODE) })
	}

	const resend = (): void => sendCode.mutate(values.email, resendCodeCallbacks)

	return (
		<div className={block}>
			<AuthHeadingComponent
				title={step === AuthStep.CODE ? 'Verifique seu e-mail' : 'Criar conta'}
				subtitle={step === AuthStep.FORM ? subtitle : undefined}
			/>

			{step === AuthStep.FORM && (
				<RegisterFormComponent
					defaultValues={values}
					nameLabel={nameLabel}
					loading={sendCode.isPending || register.isPending}
					error={sendCode.error?.message ?? register.error?.message}
					onSubmit={submitForm}
				/>
			)}

			{step === AuthStep.CODE && (
				<TwoFactorFormComponent
					email={values.email}
					loading={register.isPending}
					resending={sendCode.isPending}
					error={register.error?.message}
					onSubmit={(token) => register.mutate(token)}
					onResend={resend}
					onBack={() => setStep(AuthStep.FORM)}
				/>
			)}

			{step === AuthStep.FORM && (
				<Text className={`${block}__footer`} size="sm" ta="center" mt="lg">
					Já tem conta? <Anchor renderRoot={(props) => <Link to={routes.login} {...props} />}>Entrar</Anchor>
				</Text>
			)}
		</div>
	)
}
