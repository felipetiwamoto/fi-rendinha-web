import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../../api/auth/enums.ts'
import { LoginFlowComponent } from '../../../../components/auth/login-flow/index.tsx'
import type { StoreLoginPageProps } from './types.ts'

const StoreLoginPage = (_props: StoreLoginPageProps): JSX.Element => {
	const navigate = useNavigate()

	return (
		<LoginFlowComponent
			accountType={AccountType.STORE}
			subtitle="Painel da sua loja: pedidos, cardápio e horários"
			onSuccess={() => void navigate({ to: '/painel/pedidos' })}
		/>
	)
}

export const Route = createFileRoute('/painel/_store-auth/entrar/')({ component: StoreLoginPage })
