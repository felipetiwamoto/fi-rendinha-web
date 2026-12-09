import { Anchor } from '@mantine/core'
import { Link, Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../api/auth/enums.ts'
import { AuthCardLayoutComponent } from '../../components/auth/auth-card-layout/index.tsx'
import { hasSession } from '../../stores/session/index.ts'

/** Template das telas sem login do cliente: /entrar, /cadastro, /recuperar-senha. */
const CustomerAuthLayout = (): JSX.Element => {
	return (
		<AuthCardLayoutComponent
			footer={
				<span>
					Tem uma loja?{' '}
					<Anchor renderRoot={(props) => <Link to="/painel/entrar" {...props} />}>Acesse o painel</Anchor>
				</span>
			}
		>
			<Outlet />
		</AuthCardLayoutComponent>
	)
}

export const Route = createFileRoute('/_customer-auth')({
	// quem já está logado não precisa ver o login
	beforeLoad: () => {
		if (hasSession(AccountType.CUSTOMER)) throw redirect({ to: '/conta/pedidos' })
	},
	component: CustomerAuthLayout,
})
