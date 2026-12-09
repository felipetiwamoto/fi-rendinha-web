import { Button, Group } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, Outlet, createFileRoute, useParams } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../api/query-keys.ts'
import { publicStoresApi } from '../../../api/stores/index.ts'
import { BrandComponent } from '../../../components/ui/brand/index.tsx'
import { useCartItemCount } from '../../../stores/cart/index.ts'
import { useSessionStore } from '../../../stores/session/index.ts'
import './styles.css'
import type { PublicStoreLayoutProps } from './types.ts'

const block = 'public_store_layout'

/** Template das páginas públicas de uma loja: /loja/cardapio/<slug>, /loja/servicos/<slug>... Não exige login. */
const PublicStoreLayout = (_props: PublicStoreLayoutProps): JSX.Element => {
	// rota sem caminho próprio: o slug vem da página filha (/loja/cardapio/$slug, /loja/servicos/$slug...)
	const { slug = '' } = useParams({ strict: false })
	const cartCount = useCartItemCount(slug)
	const isLogged = useSessionStore((state) => state.sessions.customer !== null)

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })

	return (
		<div className={block}>
			<header className={`${block}__header`}>
				<div className={`${block}__bar`}>
					<div className={`${block}__brand`}>
						<Link className={`${block}__name`} to="/loja/cardapio/$slug" params={{ slug }}>
							{store.data?.profile.name ?? 'Loja'}
						</Link>
						{store.data?.servicesEnabled && (
							<nav className={`${block}__nav`} aria-label="Páginas da loja">
								<Link
									className={`${block}__link`}
									to="/loja/cardapio/$slug"
									params={{ slug }}
									activeProps={{ className: `${block}__link--active` }}
								>
									Cardápio
								</Link>
								<Link
									className={`${block}__link`}
									to="/loja/servicos/$slug"
									params={{ slug }}
									activeProps={{ className: `${block}__link--active` }}
								>
									Serviços
								</Link>
							</nav>
						)}
					</div>
					<Group gap="xs" wrap="nowrap">
						<Button
							renderRoot={(props) => <Link {...props} to={isLogged ? '/conta/pedidos' : '/entrar'} />}
							variant="subtle"
							size="sm"
						>
							{isLogged ? 'Minha conta' : 'Entrar'}
						</Button>
						<Button
							renderRoot={(props) => <Link {...props} to="/loja/carrinho/$slug" params={{ slug }} />}
							variant={cartCount > 0 ? 'filled' : 'default'}
							size="sm"
							aria-label={`Carrinho com ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`}
						>
							Carrinho <span className={`${block}__count num`}>{cartCount}</span>
						</Button>
					</Group>
				</div>
			</header>

			<main className={`${block}__main`}>
				<Outlet />
			</main>

			<footer className={`${block}__footer`}>
				<BrandComponent suffix="pedidos e agendamentos da sua loja de bairro" />
			</footer>
		</div>
	)
}

export const Route = createFileRoute('/loja/_store')({ component: PublicStoreLayout })
