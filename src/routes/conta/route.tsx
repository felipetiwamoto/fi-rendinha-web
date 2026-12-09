import { Button, Group } from '@mantine/core'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Outlet, createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, type JSX } from 'react'
import { AccountType } from '../../api/auth/enums.ts'
import { authApi } from '../../api/auth/index.ts'
import { queryKeys } from '../../api/query-keys.ts'
import { isServicesFeatureEnabled } from '../../api/stores/index.ts'
import { StoreSearchComponent } from '../../components/store-search/index.tsx'
import { BrandComponent } from '../../components/ui/brand/index.tsx'
import { hasSession, useSessionStore } from '../../stores/session/index.ts'
import './styles.css'
import type { CustomerLayoutProps, CustomerMenuItem } from './types.ts'

const block = 'customer_layout'

const MENU_ITEMS: CustomerMenuItem[] = [
	{ to: '/conta/pedidos', label: 'Pedidos' },
	{ to: '/conta/agendamentos', label: 'Agendamentos', services: true },
	{ to: '/conta/dados', label: 'Meus dados' },
]

const visibleItems = MENU_ITEMS.filter((item) => !item.services || isServicesFeatureEnabled)

/** Template da área logada do cliente: tudo em /conta/... */
const CustomerLayout = (_props: CustomerLayoutProps): JSX.Element => {
	const session = useSessionStore((state) => state.sessions.customer)
	const queryClient = useQueryClient()
	const navigate = useNavigate()

	const account = useQuery({ queryKey: queryKeys.authAccount(AccountType.CUSTOMER), queryFn: authApi.customer.me })

	// a sessão pode acabar com a página aberta (refresh recusado ou "Sair")
	useEffect(() => {
		if (!session) void navigate({ to: '/entrar' })
	}, [session, navigate])

	if (!session) return <></>

	const logout = (): void => {
		queryClient.clear()
		void authApi.customer.logout()
	}

	return (
		<div className={block}>
			<header className={`${block}__header`}>
				<div className={`${block}__bar`}>
					<BrandComponent to="/conta/pedidos" />
					<StoreSearchComponent className={`${block}__search`} />
					<Group className={`${block}__session`} gap="xs" wrap="nowrap">
						{account.data && <span className={`${block}__account`}>{account.data.name}</span>}
						<Button variant="subtle" color="gray" size="sm" onClick={logout}>
							Sair
						</Button>
					</Group>
				</div>
				<nav className={`${block}__nav`} aria-label="Minha conta">
					<ul className={`${block}__menu`}>
						{visibleItems.map((item) => (
							<li key={item.to} className={`${block}__menu_item`}>
								<Link
									className={`${block}__menu_link`}
									to={item.to}
									activeProps={{ 'aria-current': 'page', className: `${block}__menu_link--active` }}
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			</header>

			<main className={`${block}__main`}>
				<Outlet />
			</main>
		</div>
	)
}

export const Route = createFileRoute('/conta')({
	beforeLoad: ({ location }) => {
		if (!hasSession(AccountType.CUSTOMER)) throw redirect({ to: '/entrar', search: { redirect: location.href } })
	},
	component: CustomerLayout,
})
