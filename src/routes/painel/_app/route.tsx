import { useDisclosure } from '@mantine/hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Outlet, createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, type JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { authApi } from '../../../api/auth/index.ts'
import { queryKeys } from '../../../api/query-keys.ts'
import { myStoreApi } from '../../../api/stores/index.ts'
import { hasSession, useSessionStore } from '../../../stores/session/index.ts'
import { PanelSidebarComponent } from './-components/panel-sidebar/index.tsx'
import { PanelTopbarComponent } from './-components/panel-topbar/index.tsx'
import './styles.css'

const block = 'store_layout'

/** Template da área logada da loja: tudo em /painel/... */
const StoreLayout = (): JSX.Element => {
	const [isMenuOpen, { toggle: toggleMenu, close: closeMenu }] = useDisclosure()
	const session = useSessionStore((state) => state.sessions.store)
	const queryClient = useQueryClient()
	const navigate = useNavigate()

	const account = useQuery({ queryKey: queryKeys.authAccount(AccountType.STORE), queryFn: authApi.store.me })
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	// a sessão pode acabar com a página aberta (refresh recusado ou "Sair")
	useEffect(() => {
		if (!session) void navigate({ to: '/painel/entrar' })
	}, [session, navigate])

	if (!session) return <></>

	const logout = (): void => {
		queryClient.clear()
		void authApi.store.logout()
	}

	return (
		<div className={block}>
			<PanelTopbarComponent
				storeName={profile.data?.name}
				accountName={account.data?.name}
				isMenuOpen={isMenuOpen}
				onToggleMenu={toggleMenu}
				onLogout={logout}
			/>
			<div className={`${block}__body`}>
				<div className={`${block}__sidebar${isMenuOpen ? ` ${block}__sidebar--open` : ''}`}>
					<PanelSidebarComponent publicSlug={profile.data?.publicSlug} onNavigate={closeMenu} />
				</div>
				{isMenuOpen && (
					<button
						type="button"
						className={`${block}__backdrop`}
						aria-label="Fechar menu"
						onClick={closeMenu}
					/>
				)}
				<main className={`${block}__main`}>
					<Outlet />
				</main>
			</div>
		</div>
	)
}

export const Route = createFileRoute('/painel/_app')({
	beforeLoad: () => {
		if (!hasSession(AccountType.STORE)) throw redirect({ to: '/painel/entrar' })
	},
	component: StoreLayout,
})
