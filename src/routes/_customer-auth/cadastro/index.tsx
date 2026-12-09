import { createFileRoute, useNavigate } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { RegisterFlowComponent } from '../../../components/auth/register-flow/index.tsx'
import { showSuccessNotification } from '../../../utils/notifications/index.ts'
import { validateCustomerAuthSearch } from '../utils.ts'
import type { CustomerRegisterPageProps } from './types.ts'

const CustomerRegisterPage = (_props: CustomerRegisterPageProps): JSX.Element => {
	const { redirect } = Route.useSearch()
	const navigate = useNavigate()

	const goToLogin = (): void => {
		showSuccessNotification('Conta criada. Agora é só entrar.')
		void navigate({ to: '/entrar', search: { redirect } })
	}

	return (
		<RegisterFlowComponent
			accountType={AccountType.CUSTOMER}
			subtitle="Para fazer pedidos e agendar horários"
			nameLabel="Seu nome"
			onSuccess={goToLogin}
		/>
	)
}

export const Route = createFileRoute('/_customer-auth/cadastro/')({
	validateSearch: validateCustomerAuthSearch,
	component: CustomerRegisterPage,
})
