export type RedefinePasswordFormValues = {
	newPassword: string
}

export type RedefinePasswordFormComponentProps = {
	loading: boolean
	error?: string
	onSubmit: (values: RedefinePasswordFormValues) => void
	onBack: () => void
}
