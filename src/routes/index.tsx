import { Button } from '@mantine/core'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { BrandComponent } from '../components/ui/brand/index.tsx'
import { StoreMarkComponent } from '../components/ui/store-mark/index.tsx'
import { formatMoney } from '../domain/money/index.ts'
import './-home/styles.css'
import type { HomeFeature, HomePageProps, HomeStep, SampleMenuItem } from './-home/types.ts'

const block = 'home_page'

/** Loja de exemplo enquanto não existe uma vitrine de lojas. */
const SAMPLE_STORE_SLUG = 'doceria-da-ana'
const SAMPLE_STORE_NAME = 'Doceria da Ana'

/** O cardápio desenhado no topo: é o que o cliente da loja vê no celular. */
const SAMPLE_ITEMS: SampleMenuItem[] = [
	{ name: 'Bolo de cenoura', description: 'Fatia com cobertura de chocolate', priceCents: 1200, quantity: 2 },
	{ name: 'Brigadeiro gourmet', description: 'Caixa com 4 unidades', priceCents: 1800, quantity: 0 },
	{ name: 'Café coado', description: '300 ml', priceCents: 700, quantity: 1 },
]

const STEPS: HomeStep[] = [
	{ title: 'Monte o cardápio', text: 'Produtos, preços, categorias e o horário de funcionamento.' },
	{ title: 'Divulgue o link', text: 'No Instagram, no WhatsApp ou num QR code no balcão.' },
	{ title: 'Atenda pelo painel', text: 'Aceite, prepare e entregue. O pagamento você combina no WhatsApp.' },
]

const FEATURES: HomeFeature[] = [
	{ title: 'Entrega, retirada ou no local', text: 'A taxa de entrega sai da distância, sozinha.' },
	{ title: 'Serviços com hora marcada', text: 'O cliente escolhe o horário livre e você confirma.' },
	{ title: 'Sem comissão por pedido', text: 'O pagamento é direto entre você e o cliente.' },
]

const HomePage = (_props: HomePageProps): JSX.Element => {
	const cartCount = SAMPLE_ITEMS.reduce((total, item) => total + item.quantity, 0)
	const cartTotal = SAMPLE_ITEMS.reduce((total, item) => total + item.quantity * item.priceCents, 0)

	return (
		<div className={block}>
			<header className={`${block}__header`}>
				<div className={`${block}__container ${block}__bar`}>
					<BrandComponent to="/" />
					<nav className={`${block}__nav`} aria-label="Acesso">
						<Link className={`${block}__nav_link`} to="/entrar">
							Entrar como cliente
						</Link>
						<Button variant="default" renderRoot={(props) => <Link to="/painel/entrar" {...props} />}>
							Painel da loja
						</Button>
					</nav>
				</div>
			</header>

			<main>
				<section className={`${block}__hero grid-paper`}>
					<div className={`${block}__container ${block}__hero_grid`}>
						<div className={`${block}__hero_content`}>
							<h1 className={`${block}__title`}>Sua loja no celular do cliente.</h1>
							<p className={`${block}__lead`}>
								Cardápio com link próprio, pedidos no painel e conversa no WhatsApp.
							</p>
							<div className={`${block}__actions`}>
								<Button size="lg" renderRoot={(props) => <Link to="/painel/cadastro" {...props} />}>
									Criar minha loja
								</Button>
								<Button
									size="lg"
									variant="default"
									renderRoot={(props) => (
										<Link
											to="/loja/cardapio/$slug"
											params={{ slug: SAMPLE_STORE_SLUG }}
											{...props}
										/>
									)}
								>
									Ver uma loja de exemplo
								</Button>
							</div>
						</div>

						<div className={`${block}__phone`} aria-label="Exemplo de cardápio no celular" role="img">
							<div className={`${block}__phone_store`}>
								<StoreMarkComponent name={SAMPLE_STORE_NAME} size="sm" />
								<span className={`${block}__phone_name`}>{SAMPLE_STORE_NAME}</span>
								<span className={`${block}__phone_open`}>Aberta</span>
							</div>
							<ul className={`${block}__phone_list`}>
								{SAMPLE_ITEMS.map((item) => (
									<li key={item.name} className={`${block}__phone_item`}>
										<span className={`${block}__phone_content`}>
											<span className={`${block}__phone_title`}>{item.name}</span>
											<span className={`${block}__phone_text`}>{item.description}</span>
											<span className={`${block}__phone_price`}>
												{formatMoney(item.priceCents)}
											</span>
										</span>
										<span className={`${block}__phone_quantity`}>
											{item.quantity > 0 ? `${item.quantity}×` : '+'}
										</span>
									</li>
								))}
							</ul>
							<div className={`${block}__phone_cart`}>
								<span>Ver carrinho · {cartCount} itens</span>
								<span className={`${block}__phone_total`}>{formatMoney(cartTotal)}</span>
							</div>
						</div>
					</div>
				</section>

				<section className={`${block}__band`} aria-labelledby={`${block}-steps`}>
					<div className={`${block}__container`}>
						<h2 className={`${block}__band_title`} id={`${block}-steps`}>
							Do cadastro ao primeiro pedido
						</h2>
						<ol className={`${block}__steps`}>
							{STEPS.map((step, index) => (
								<li key={step.title} className={`${block}__step_item`}>
									<span className={`${block}__step_number`}>{index + 1}</span>
									<h3 className={`${block}__step_title`}>{step.title}</h3>
									<p className={`${block}__step_text`}>{step.text}</p>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section className={`${block}__features`} aria-label="O que vem junto">
					<div className={`${block}__container ${block}__features_grid`}>
						{FEATURES.map((feature) => (
							<div key={feature.title} className={`${block}__feature_item`}>
								<h3 className={`${block}__feature_title`}>{feature.title}</h3>
								<p className={`${block}__feature_text`}>{feature.text}</p>
							</div>
						))}
					</div>
				</section>

				<section className={`${block}__closing`}>
					<div className={`${block}__container ${block}__closing_content`}>
						<h2 className={`${block}__closing_title`}>Abra sua loja hoje.</h2>
						<Button size="lg" renderRoot={(props) => <Link to="/painel/cadastro" {...props} />}>
							Criar minha loja
						</Button>
					</div>
				</section>
			</main>

			<footer className={`${block}__footer`}>
				<div className={`${block}__container ${block}__footer_content`}>
					<BrandComponent to="/" />
					<nav className={`${block}__footer_nav`} aria-label="Rodapé">
						<Link className={`${block}__footer_link`} to="/entrar">
							Área do cliente
						</Link>
						<Link className={`${block}__footer_link`} to="/painel/entrar">
							Painel da loja
						</Link>
					</nav>
				</div>
			</footer>
		</div>
	)
}

export const Route = createFileRoute('/')({ component: HomePage })
