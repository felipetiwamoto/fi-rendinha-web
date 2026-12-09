import type { AccountType } from '../../../api/auth/enums.ts'

export type ForgotPasswordStepTitle = {
	title: string
	subtitle?: string
}

export type ForgotPasswordFlowComponentProps = {
	accountType: AccountType
	/** Senha trocada; o próximo passo é entrar com ela. */
	onSuccess: () => void
}
