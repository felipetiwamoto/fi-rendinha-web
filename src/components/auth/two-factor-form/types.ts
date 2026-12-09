export type TwoFactorFormComponentProps = {
	/** Para onde o código foi enviado. */
	email: string
	loading: boolean
	resending: boolean
	error?: string
	onSubmit: (token: string) => void
	onResend: () => void
	onBack: () => void
}
