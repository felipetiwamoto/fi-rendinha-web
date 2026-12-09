import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { ForgotPasswordFlowComponent } from '../../../components/auth/forgot-password-flow/index.tsx'
import { showSuccessNotification } from '../../../utils/notifications/index.ts'
import type { CustomerForgotPasswordPageProps } from './types.ts'

const CustomerForgotPasswordPage = (_props: CustomerForgotPasswordPageProps): JSX.Element => {
	const navigate = useNavigate()

	const goToLogin = (): void => {
		showSuccessNotification('Senha alterada. Entre com a nova senha.')
		void navigate({ to: '/entrar' })
	}

	return <ForgotPasswordFlowComponent accountType={AccountType.CUSTOMER} onSuccess={goToLogin} />
}

export const Route = createFileRoute('/_customer-auth/recuperar-senha/')({ component: CustomerForgotPasswordPage })
