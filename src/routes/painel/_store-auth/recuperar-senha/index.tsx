import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../../api/auth/enums.ts'
import { ForgotPasswordFlowComponent } from '../../../../components/auth/forgot-password-flow/index.tsx'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import type { StoreForgotPasswordPageProps } from './types.ts'

const StoreForgotPasswordPage = (_props: StoreForgotPasswordPageProps): JSX.Element => {
	const navigate = useNavigate()

	const goToLogin = (): void => {
		showSuccessNotification('Senha alterada. Entre com a nova senha.')
		void navigate({ to: '/painel/entrar' })
	}

	return <ForgotPasswordFlowComponent accountType={AccountType.STORE} onSuccess={goToLogin} />
}

export const Route = createFileRoute('/painel/_store-auth/recuperar-senha/')({ component: StoreForgotPasswordPage })
