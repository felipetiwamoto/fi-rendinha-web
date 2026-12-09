import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { LoginFlowComponent } from '../../../components/auth/login-flow/index.tsx'
import { validateCustomerAuthSearch } from '../utils.ts'
import type { CustomerLoginPageProps } from './types.ts'

const CustomerLoginPage = (_props: CustomerLoginPageProps): JSX.Element => {
	const { redirect } = Route.useSearch()
	const router = useRouter()
	const navigate = useNavigate()

	const goToNextPage = (): void => {
		if (redirect) {
			router.history.push(redirect)
			return
		}
		void navigate({ to: '/conta/pedidos' })
	}

	return (
		<LoginFlowComponent
			accountType={AccountType.CUSTOMER}
			subtitle="Acompanhe seus pedidos e agendamentos"
			onSuccess={goToNextPage}
		/>
	)
}

export const Route = createFileRoute('/_customer-auth/entrar/')({
	validateSearch: validateCustomerAuthSearch,
	component: CustomerLoginPage,
})
