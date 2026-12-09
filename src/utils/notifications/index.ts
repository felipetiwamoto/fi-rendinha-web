import { notifications } from '@mantine/notifications'

export const showErrorNotification = (error: Error): void => {
	notifications.show({ color: 'red', message: error.message })
}

export const showSuccessNotification = (message: string): void => {
	notifications.show({ color: 'green', message })
}

/** Callbacks do "reenviar código" do 2FA, iguais em login, cadastro e esqueci a senha. */
export const resendCodeCallbacks = {
	onSuccess: (): void => {
		notifications.show({ message: 'Enviamos um novo código.' })
	},
	onError: showErrorNotification,
}
