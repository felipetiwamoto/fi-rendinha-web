import { Button } from '@mantine/core'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { BrandComponent } from '../components/ui/brand/index.tsx'
import './-home/styles.css'
import type { HomePageProps } from './-home/types.ts'

const block = 'home_page'

/** Loja de exemplo enquanto não existe uma vitrine de lojas. */
const SAMPLE_STORE_SLUG = 'doceria-da-ana'

const HomePage = (_props: HomePageProps): JSX.Element => {
	return (
		<div className={block}>
			<header className={`${block}__header`}>
				<BrandComponent />
				<nav className={`${block}__nav`} aria-label="Acesso">
					<Link className={`${block}__nav_link`} to="/entrar">
						Entrar como cliente
					</Link>
					<Button size="sm" renderRoot={(props) => <Link to="/painel/entrar" {...props} />}>
						Painel da loja
					</Button>
				</nav>
			</header>

			<main className={`${block}__main`}>
				<section className={`${block}__hero`}>
					<h1 className={`${block}__title`}>Sua cozinha, sua vitrine.</h1>
					<p className={`${block}__lead`}>
						Monte o cardápio, receba pedidos e combine o pagamento direto pelo WhatsApp.
					</p>
					<div className={`${block}__actions`}>
						<Button size="md" renderRoot={(props) => <Link to="/painel/cadastro" {...props} />}>
							Criar minha loja
						</Button>
						<Button
							size="md"
							variant="default"
							renderRoot={(props) => (
								<Link to="/loja/cardapio/$slug" params={{ slug: SAMPLE_STORE_SLUG }} {...props} />
							)}
						>
							Ver uma loja de exemplo
						</Button>
					</div>
				</section>

				<ol className={`${block}__steps`}>
					<li className={`${block}__step_item`}>
						<span className={`${block}__step_number figure_mono`}>1</span>
						<p className={`${block}__step_text`}>Cadastre produtos, categorias e um cardápio ativo.</p>
					</li>
					<li className={`${block}__step_item`}>
						<span className={`${block}__step_number figure_mono`}>2</span>
						<p className={`${block}__step_text`}>
							Divulgue o link da sua loja; o cliente monta o carrinho.
						</p>
					</li>
					<li className={`${block}__step_item`}>
						<span className={`${block}__step_number figure_mono`}>3</span>
						<p className={`${block}__step_text`}>Aceite o pedido e acerte o pagamento pelo WhatsApp.</p>
					</li>
				</ol>
			</main>
		</div>
	)
}

export const Route = createFileRoute('/')({ component: HomePage })
