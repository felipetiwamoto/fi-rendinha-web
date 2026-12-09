import { Button } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, Outlet, createFileRoute, useParams } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../api/query-keys.ts'
import { publicStoresApi } from '../../../api/stores/index.ts'
import { BrandComponent } from '../../../components/ui/brand/index.tsx'
import { StoreMarkComponent } from '../../../components/ui/store-mark/index.tsx'
import { useSessionStore } from '../../../stores/session/index.ts'
import './styles.css'
import type { PublicStoreLayoutProps } from './types.ts'

const block = 'public_store_layout'

/** Template das páginas públicas de uma loja: /loja/cardapio/<slug>, /loja/servicos/<slug>... Não exige login. */
const PublicStoreLayout = (_props: PublicStoreLayoutProps): JSX.Element => {
	// rota sem caminho próprio: o slug vem da página filha (/loja/cardapio/$slug, /loja/servicos/$slug...)
	const { slug = '' } = useParams({ strict: false })
	const isLogged = useSessionStore((state) => state.sessions.customer !== null)

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })
	const storeName = store.data?.profile.name ?? 'Loja'

	return (
		<div className={block}>
			<header className={`${block}__header`}>
				<div className={`${block}__bar`}>
					<Link className={`${block}__store`} to="/loja/cardapio/$slug" params={{ slug }}>
						<StoreMarkComponent name={storeName} size="sm" />
						<span className={`${block}__name`}>{storeName}</span>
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
					<nav className={`${block}__actions`} aria-label="Sua conta">
						<Button renderRoot={(props) => <Link {...props} to="/conta/pedidos" />} variant="subtle">
							Meus pedidos
						</Button>
						{!isLogged && (
							<Button
								className={`${block}__login`}
								renderRoot={(props) => <Link {...props} to="/entrar" />}
								variant="default"
							>
								Entrar
							</Button>
						)}
					</nav>
				</div>
			</header>

			<main className={`${block}__main`}>
				<Outlet />
			</main>

			<footer className={`${block}__footer`}>
				<span className={`${block}__footer_text`}>Feito com</span>
				<BrandComponent to="/" />
			</footer>
		</div>
	)
}

export const Route = createFileRoute('/loja/_store')({ component: PublicStoreLayout })
