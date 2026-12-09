import { Accordion, Button } from '@mantine/core'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { BrandComponent } from '../components/ui/brand/index.tsx'
import { IconComponent } from '../components/ui/icon/index.tsx'
import { DevicePreviewComponent } from './-home/device-preview/index.tsx'
import type { DevicePreviewItem } from './-home/device-preview/types.ts'
import { PlanCardComponent } from './-home/plan-card/index.tsx'
import './-home/styles.css'
import type { HomeBenefit, HomeIdentityItem, HomePageProps, HomeQuestion, HomeStep } from './-home/types.ts'

const block = 'home_page'

const PREVIEW_STORE_NAME = 'Padaria do Bairro'

/** O que aparece na vitrine desenhada no topo: só nome, descrição e preço, como na loja de verdade. */
const PREVIEW_ITEMS: DevicePreviewItem[] = [
	{ name: 'Pão francês', description: 'Unidade, saindo do forno', priceCents: 90 },
	{ name: 'Bolo de cenoura', description: 'Fatia com cobertura de chocolate', priceCents: 1200 },
	{ name: 'Café coado', description: 'Copo de 300 ml', priceCents: 700 },
	{ name: 'Pão de queijo', description: 'Porção com 6 unidades', priceCents: 1500 },
]

const BENEFITS: HomeBenefit[] = [
	{
		icon: 'link',
		title: 'Um link com o nome da sua loja',
		text: 'Escolha o endereço e divulgue onde quiser: Instagram, WhatsApp, Google ou na vitrine.',
	},
	{
		icon: 'qr',
		title: 'QR code na loja física',
		text: 'Imprima o QR code e coloque na mesa ou no balcão. Ele vira o seu cardápio digital, sempre com o preço certo.',
	},
	{
		icon: 'calendar',
		title: 'Produtos e também serviços',
		text: 'Além do cardápio, ofereça serviços com agenda: o cliente escolhe o horário e você confirma.',
	},
	{
		icon: 'list',
		title: 'Pedidos organizados',
		text: 'Aceite ou recuse cada pedido, defina horários e escolha entre consumo no local, retirada e entrega.',
	},
]

const STEPS: HomeStep[] = [
	{
		title: 'Cadastre o que você vende',
		text: 'Nome, descrição e preço. Não precisa de foto de nada: nem sua, nem da loja, nem dos produtos. O cardápio fica limpo e abre rápido até em celular simples.',
	},
	{
		title: 'Divulgue o seu link',
		text: 'Coloque na bio, mande para os clientes e espalhe o QR code pela loja. Quem abrir vê o cardápio e os serviços na hora.',
	},
	{
		title: 'Receba os pedidos no painel',
		text: 'Cada pedido chega com os itens e o contato do cliente. Você aceita, prepara e acompanha tudo em um só lugar.',
	},
]

const WHAT_WE_ARE: HomeIdentityItem[] = [
	{ title: 'A vitrine da sua loja', text: 'Cardápio e serviços num link seu, com QR code para a loja física.' },
	{ title: 'A gestão do dia a dia', text: 'Pedidos, agendamentos e horários organizados num painel.' },
	{ title: 'Um valor fixo por mês', text: 'Dez pedidos ou mil: você paga o mesmo, sem comissão.' },
]

const PAYMENT_STEPS: string[] = ['Pedido no painel', 'Conversa no WhatsApp', 'Você recebe']

const PLAN_FEATURES: string[] = [
	'Nenhuma taxa sobre os pedidos',
	'Link personalizado da sua loja',
	'QR code para usar como cardápio',
	'Produtos e serviços com agenda',
	'Painel de pedidos e horários',
]

const QUESTIONS: HomeQuestion[] = [
	{
		question: 'Vocês cobram alguma porcentagem das vendas?',
		answer: 'Não. Você paga só a mensalidade ou a anuidade. Não existe taxa por pedido, não importa quanto você venda.',
	},
	{
		question: 'Preciso tirar fotos dos produtos ou da loja?',
		answer: 'Não. A Rendinha não usa fotos: nem suas, nem da loja, nem dos produtos. Você cadastra nome, descrição e preço.',
	},
	{
		question: 'Como eu recebo o pagamento dos clientes?',
		answer: 'A Rendinha não faz transações online. Você combina o pagamento direto com o cliente pelo WhatsApp e recebe do jeito que já está acostumado.',
	},
	{
		question: 'Dá para usar na loja física?',
		answer: 'Sim. Imprima o QR code e deixe na mesa ou no balcão: o cliente abre o cardápio no próprio celular.',
	},
	{
		question: 'Posso vender serviços além de produtos?',
		answer: 'Pode. Cadastre os serviços, defina a agenda e o cliente escolhe o horário. Você confirma ou recusa pelo painel.',
	},
	{
		question: 'Como funciona o plano anual?',
		answer: 'Você paga R$ 209,00 de uma vez e usa por 12 meses. São 10 mensalidades: os outros 2 meses ficam por nossa conta.',
	},
]

/** Página de apresentação da Rendinha para quem tem loja. */
const HomePage = (_props: HomePageProps): JSX.Element => {
	const renderSignupButton = (size: 'md' | 'xl'): JSX.Element => {
		return (
			<Button size={size} renderRoot={(props) => <Link to="/painel/cadastro" {...props} />}>
				Criar minha loja
			</Button>
		)
	}

	return (
		<div className={block}>
			<header className={`${block}__header`}>
				<div className={`${block}__container ${block}__bar`}>
					<BrandComponent to="/" />
					<nav className={`${block}__nav`} aria-label="Principal">
						<a className={`${block}__nav_link`} href="#como">
							Como funciona
						</a>
						<a className={`${block}__nav_link`} href="#somos">
							O que somos
						</a>
						<a className={`${block}__nav_link`} href="#planos">
							Planos
						</a>
						<a className={`${block}__nav_link`} href="#duvidas">
							Dúvidas
						</a>
					</nav>
					<div className={`${block}__header_actions`}>
						<Button
							className={`${block}__login`}
							variant="subtle"
							renderRoot={(props) => <Link to="/entrar" {...props} />}
						>
							Entrar como cliente
						</Button>
						<Button
							className={`${block}__login`}
							variant="default"
							renderRoot={(props) => <Link to="/painel/entrar" {...props} />}
						>
							Painel da loja
						</Button>
						{renderSignupButton('md')}
					</div>
				</div>
			</header>

			<main>
				<section className={`${block}__hero grid-paper`}>
					<div className={`${block}__container ${block}__hero_grid`}>
						<div className={`${block}__hero_content`}>
							<p className={`${block}__highlight`}>Nenhuma taxa sobre os seus pedidos</p>
							<h1 className={`${block}__title`}>A vitrine da sua loja, com o seu link. Sem comissão.</h1>
							<p className={`${block}__lead`}>
								Cardápio, serviços e pedidos num só lugar. Você paga só a mensalidade e fica com tudo o
								que vender.
							</p>
							<div className={`${block}__actions`}>
								{renderSignupButton('xl')}
								<Button size="xl" variant="default" component="a" href="#como">
									Ver como funciona
								</Button>
							</div>
							<p className={`${block}__price_hint`}>
								A partir de <strong>R$ 17,42 por mês</strong> no plano anual.
							</p>
							<p className={`${block}__customer_hint`}>
								Quer fazer um pedido?{' '}
								<Link className={`${block}__customer_link`} to="/entrar">
									Entrar como cliente
								</Link>
							</p>
						</div>
						<DevicePreviewComponent storeName={PREVIEW_STORE_NAME} items={PREVIEW_ITEMS} />
					</div>
				</section>

				<section className={`${block}__fee`} aria-labelledby="taxa">
					<div className={`${block}__container ${block}__fee_grid`}>
						<p className={`${block}__fee_value`}>0%</p>
						<div className={`${block}__fee_content`}>
							<h2 id="taxa" className={`${block}__fee_title`}>
								de taxa sobre cada pedido. Hoje e sempre.
							</h2>
							<p className={`${block}__fee_text`}>
								Muitos aplicativos ficam com uma parte de cada venda. Na Rendinha o valor é fixo: a
								mensalidade. Vendeu mais no mês? O lucro a mais é todo seu.
							</p>
						</div>
					</div>
				</section>

				<section className={`${block}__section`} aria-labelledby="beneficios">
					<div className={`${block}__container ${block}__stack`}>
						<h2 id="beneficios" className={`${block}__section_title`}>
							Tudo o que a sua loja precisa para vender pela internet
						</h2>
						<div className={`${block}__benefits`}>
							{BENEFITS.map((benefit, index) => (
								<article key={benefit.title} className={`${block}__benefit`}>
									<IconComponent name={benefit.icon} size={32} />
									<h3 className={`${block}__benefit_title`}>{benefit.title}</h3>
									<p className={`${block}__text`}>{benefit.text}</p>
									{index === 0 && (
										<p className={`${block}__link_example`}>
											rendinha.app/loja/cardapio/
											<strong className={`${block}__link_slug`}>sua-loja</strong>
										</p>
									)}
								</article>
							))}
						</div>
					</div>
				</section>

				<section
					id="como"
					className={`${block}__section ${block}__section--surface`}
					aria-labelledby="como-titulo"
				>
					<div className={`${block}__container ${block}__stack`}>
						<div className={`${block}__heading`}>
							<h2 id="como-titulo" className={`${block}__section_title`}>
								Sua vitrine pronta em uma tarde
							</h2>
							<p className={`${block}__lead`}>Sem fotógrafo e sem integração complicada.</p>
						</div>
						<ol className={`${block}__steps`}>
							{STEPS.map((step, index) => (
								<li key={step.title} className={`${block}__steps_item`}>
									<span className={`${block}__step_number`}>
										{String(index + 1).padStart(2, '0')}
									</span>
									<h3 className={`${block}__step_title`}>{step.title}</h3>
									<p className={`${block}__text`}>{step.text}</p>
								</li>
							))}
						</ol>
					</div>
				</section>

				<section id="somos" className={`${block}__section`} aria-labelledby="somos-titulo">
					<div className={`${block}__container ${block}__stack`}>
						<div className={`${block}__heading`}>
							<h2 id="somos-titulo" className={`${block}__section_title`}>
								O que somos e o que não somos
							</h2>
							<p className={`${block}__lead`}>Para você saber exatamente o que contratar.</p>
						</div>
						<div className={`${block}__identity`}>
							<div className={`${block}__identity_card`}>
								<h3 className={`${block}__identity_title`}>O que somos</h3>
								<ul className={`${block}__identity_list`}>
									{WHAT_WE_ARE.map((item) => (
										<li key={item.title} className={`${block}__identity_item`}>
											<span className={`${block}__check`}>
												<IconComponent name="check" size={22} />
											</span>
											<span className={`${block}__identity_content`}>
												<span className={`${block}__identity_label`}>{item.title}</span>
												<span className={`${block}__identity_text`}>{item.text}</span>
											</span>
										</li>
									))}
								</ul>
							</div>
							<div className={`${block}__identity_card ${block}__identity_card--dark`}>
								<h3 className={`${block}__identity_title`}>O que não somos</h3>
								<div className={`${block}__not_main`}>
									<p className={`${block}__not_title`}>Não somos uma forma de pagamento.</p>
									<p className={`${block}__not_text`}>
										Nenhuma venda passa pela Rendinha e nada é cobrado online. O valor vai direto do
										cliente para você: é só combinar pelo WhatsApp e receber do jeito que você já
										recebe hoje.
									</p>
									<ol className={`${block}__payment`} aria-label="Como o pagamento acontece">
										{PAYMENT_STEPS.map((step, index) => (
											<li
												key={step}
												className={
													index === PAYMENT_STEPS.length - 1
														? `${block}__payment_item ${block}__payment_item--final`
														: `${block}__payment_item`
												}
											>
												{step}
											</li>
										))}
									</ol>
								</div>
								<div className={`${block}__not_secondary`}>
									<p className={`${block}__identity_label`}>Não somos um catálogo de fotos.</p>
									<p className={`${block}__not_text`}>
										A página mostra nome, descrição e preço. Você não envia nenhuma imagem.
									</p>
								</div>
							</div>
						</div>
					</div>
				</section>

				<section
					id="planos"
					className={`${block}__section ${block}__section--plans grid-paper`}
					aria-labelledby="planos-titulo"
				>
					<div className={`${block}__container ${block}__stack ${block}__stack--centered`}>
						<div className={`${block}__heading ${block}__heading--centered`}>
							<p className={`${block}__discount`}>40% de desconto por tempo limitado</p>
							<h2 id="planos-titulo" className={`${block}__section_title`}>
								Um preço que cabe em qualquer loja
							</h2>
							<p className={`${block}__lead`}>
								Os dois planos têm tudo incluído. A diferença é só como você prefere pagar.
							</p>
						</div>
						<div className={`${block}__plans`}>
							<PlanCardComponent
								name="Mensal"
								description="Pague mês a mês."
								originalPrice="R$ 34,90"
								price="R$ 20,90"
								period="/mês"
								features={PLAN_FEATURES}
								actionLabel="Assinar o mensal"
							/>
							<PlanCardComponent
								name="Anual"
								description="Pague 10 meses e use 12."
								originalPrice="R$ 349,00"
								price="R$ 209,00"
								period="/ano"
								note={
									<>
										Sai por <strong>R$ 17,42 por mês</strong>.
									</>
								}
								badge="2 meses grátis"
								features={PLAN_FEATURES}
								actionLabel="Assinar o anual"
								highlighted
							/>
						</div>
					</div>
				</section>

				<section id="duvidas" className={`${block}__section`} aria-labelledby="duvidas-titulo">
					<div className={`${block}__container ${block}__container--narrow ${block}__stack`}>
						<h2 id="duvidas-titulo" className={`${block}__section_title`}>
							Dúvidas comuns
						</h2>
						<Accordion className={`${block}__faq`} chevron={<IconComponent name="plus" size={20} />}>
							{QUESTIONS.map((item) => (
								<Accordion.Item key={item.question} value={item.question}>
									<Accordion.Control>{item.question}</Accordion.Control>
									<Accordion.Panel>{item.answer}</Accordion.Panel>
								</Accordion.Item>
							))}
						</Accordion>
					</div>
				</section>

				<section className={`${block}__final`} aria-labelledby="final">
					<div className={`${block}__container ${block}__final_grid`}>
						<h2 id="final" className={`${block}__final_title`}>
							Abra sua loja na internet sem dividir o que você vende.
						</h2>
						<Button
							size="xl"
							className={`${block}__final_button`}
							renderRoot={(props) => <Link to="/painel/cadastro" {...props} />}
						>
							Criar minha loja
						</Button>
					</div>
				</section>
			</main>

			<footer className={`${block}__footer`}>
				<div className={`${block}__container ${block}__footer_grid`}>
					<p className={`${block}__footer_brand`}>
						<span className={`${block}__footer_name`}>Rendinha</span>
						Vitrine e gestão para lojas de bairro.
					</p>
					<nav className={`${block}__footer_nav`} aria-label="Rodapé">
						<Link className={`${block}__footer_link`} to="/painel/entrar">
							Entrar
						</Link>
						<Link className={`${block}__footer_link`} to="/entrar">
							Área do cliente
						</Link>
						<a className={`${block}__footer_link`} href="#planos">
							Planos
						</a>
						<a className={`${block}__footer_link`} href="#duvidas">
							Dúvidas
						</a>
					</nav>
				</div>
			</footer>
		</div>
	)
}

export const Route = createFileRoute('/')({ component: HomePage })
