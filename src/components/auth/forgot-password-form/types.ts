export type ForgotPasswordFormValues = {
	email: string
}

export type ForgotPasswordFormComponentProps = {
	defaultValues?: ForgotPasswordFormValues
	onSubmit: (values: ForgotPasswordFormValues) => void
}
