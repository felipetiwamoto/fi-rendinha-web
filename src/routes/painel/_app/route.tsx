import { AppShell, Burger, Button, Group, NavLink, Text } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Outlet, createFileRoute, redirect, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, type JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { authApi } from '../../../api/auth/index.ts'
import { queryKeys } from '../../../api/query-keys.ts'
import { isServicesFeatureEnabled, myStoreApi } from '../../../api/stores/index.ts'
import { BrandComponent } from '../../../components/ui/brand/index.tsx'
import { hasSession, useSessionStore } from '../../../stores/session/index.ts'
import './styles.css'
import type { StoreMenuGroup } from './types.ts'

const block = 'store_layout'

const MENU_GROUPS: StoreMenuGroup[] = [
	{
		label: 'Produtos',
		items: [
			{ to: '/painel/pedidos', label: 'Pedidos' },
			{ to: '/painel/cardapios', label: 'Cardápios' },
			{ to: '/painel/produtos', label: 'Produtos' },
			{ to: '/painel/categorias', label: 'Categorias' },
			{ to: '/painel/tags', label: 'Tags' },
			{ to: '/painel/horarios', label: 'Horário de atendimento' },
			{ to: '/painel/atendimento', label: 'Consumo, retirada e entrega' },
			{ to: '/painel/cardapios/pagina', label: 'Página do cardápio' },
		],
	},
	{
		label: 'Serviços',
		services: true,
		items: [
			{ to: '/painel/agendamentos', label: 'Agendamentos' },
			{ to: '/painel/servicos', label: 'Serviços' },
			{ to: '/painel/servicos/agenda', label: 'Agenda de serviços' },
			{ to: '/painel/servicos/pagina', label: 'Página de serviços' },
		],
	},
	{
		label: 'Loja',
		items: [{ to: '/painel/loja', label: 'Dados da loja' }],
	},
]

/** Com o módulo de serviços desligado, a seção dele nem aparece. */
const visibleGroups = MENU_GROUPS.filter((group) => !group.services || isServicesFeatureEnabled)

/** Template da área logada da loja: tudo em /painel/... */
const StoreLayout = (): JSX.Element => {
	const [opened, { toggle, close }] = useDisclosure()
	const session = useSessionStore((state) => state.sessions.store)
	const { pathname } = useLocation()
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

	// o item mais específico vence: /painel/servicos/agenda não acende "Serviços"
	const activeItem = visibleGroups
		.flatMap((group) => group.items)
		.filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
		.sort((itemA, itemB) => itemB.to.length - itemA.to.length)[0]

	return (
		<AppShell
			className={block}
			header={{ height: 60 }}
			navbar={{ width: 260, breakpoint: 'md', collapsed: { mobile: !opened } }}
			padding="lg"
		>
			<AppShell.Header className={`${block}__header`}>
				<Group h="100%" px="md" justify="space-between" wrap="nowrap">
					<Group gap="sm" wrap="nowrap">
						<Burger opened={opened} onClick={toggle} hiddenFrom="md" size="sm" aria-label="Abrir menu" />
						<BrandComponent to="/painel/pedidos" suffix={profile.data?.name} />
					</Group>
					<Group gap="xs" wrap="nowrap">
						{account.data && (
							<Text className={`${block}__account`} size="sm" c="dimmed" visibleFrom="sm">
								{account.data.name}
							</Text>
						)}
						<Button variant="subtle" color="gray" size="sm" onClick={logout}>
							Sair
						</Button>
					</Group>
				</Group>
			</AppShell.Header>

			<AppShell.Navbar className={`${block}__navbar`} p="sm">
				<nav className={`${block}__nav`} aria-label="Menu do painel">
					{visibleGroups.map((group) => (
						<div key={group.label} className={`${block}__nav_group`}>
							<p className={`${block}__nav_label`}>{group.label}</p>
							{group.items.map((item) => (
								<NavLink
									key={item.to}
									className={`${block}__nav_link`}
									label={item.label}
									active={activeItem?.to === item.to}
									aria-current={activeItem?.to === item.to ? 'page' : undefined}
									onClick={close}
									// o destaque vem só de activeItem; o Link não marca as rotas-pai como ativas
									renderRoot={(props) => (
										<Link to={item.to} activeOptions={{ exact: true }} {...props} />
									)}
								/>
							))}
						</div>
					))}
					{profile.data && (
						<a
							className={`${block}__public_link`}
							href={`/loja/cardapio/${profile.data.publicSlug}`}
							target="_blank"
							rel="noopener noreferrer"
						>
							Ver minha página pública
						</a>
					)}
				</nav>
			</AppShell.Navbar>

			<AppShell.Main className={`${block}__main`}>
				<div className={`${block}__content`}>
					<Outlet />
				</div>
			</AppShell.Main>
		</AppShell>
	)
}

export const Route = createFileRoute('/painel/_app')({
	beforeLoad: () => {
		if (!hasSession(AccountType.STORE)) throw redirect({ to: '/painel/entrar' })
	},
	component: StoreLayout,
})
