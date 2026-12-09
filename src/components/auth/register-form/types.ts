export type RegisterFormValues = {
	name: string
	email: string
	password: string
}

export type RegisterFormComponentProps = {
	defaultValues?: RegisterFormValues
	nameLabel: string
	loading: boolean
	error?: string
	onSubmit: (values: RegisterFormValues) => void
}
