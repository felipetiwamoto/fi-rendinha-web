import { Anchor } from '@mantine/core'
import { Link, Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { AuthCardLayoutComponent } from '../../../components/auth/auth-card-layout/index.tsx'
import { hasSession } from '../../../stores/session/index.ts'

/** Template das telas sem login da loja: /painel/entrar, /painel/cadastro, /painel/recuperar-senha. */
const StoreAuthLayout = (): JSX.Element => {
	return (
		<AuthCardLayoutComponent
			brandSuffix="para lojas"
			footer={
				<span>
					Quer fazer um pedido?{' '}
					<Anchor renderRoot={(props) => <Link to="/entrar" {...props} />}>Entre como cliente</Anchor>
				</span>
			}
		>
			<Outlet />
		</AuthCardLayoutComponent>
	)
}

export const Route = createFileRoute('/painel/_store-auth')({
	beforeLoad: () => {
		if (hasSession(AccountType.STORE)) throw redirect({ to: '/painel/pedidos' })
	},
	component: StoreAuthLayout,
})
