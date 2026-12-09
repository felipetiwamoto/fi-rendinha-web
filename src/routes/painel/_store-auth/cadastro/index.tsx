import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../../api/auth/enums.ts'
import { RegisterFlowComponent } from '../../../../components/auth/register-flow/index.tsx'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import type { StoreRegisterPageProps } from './types.ts'

const StoreRegisterPage = (_props: StoreRegisterPageProps): JSX.Element => {
	const navigate = useNavigate()

	const goToLogin = (): void => {
		showSuccessNotification('Conta da loja criada. Agora é só entrar.')
		void navigate({ to: '/painel/entrar' })
	}

	return (
		<RegisterFlowComponent
			accountType={AccountType.STORE}
			subtitle="Comece a vender pelo Rendinha"
			nameLabel="Nome do responsável"
			onSuccess={goToLogin}
		/>
	)
}

export const Route = createFileRoute('/painel/_store-auth/cadastro/')({ component: StoreRegisterPage })
