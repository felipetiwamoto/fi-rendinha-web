export type LoginFormValues = {
	email: string
	password: string
}

export type LoginFormComponentProps = {
	defaultValues?: LoginFormValues
	forgotPasswordTo: '/painel/recuperar-senha' | '/recuperar-senha'
	loading: boolean
	error?: string
	onSubmit: (values: LoginFormValues) => void
}
