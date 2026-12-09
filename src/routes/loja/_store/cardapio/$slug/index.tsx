import { Button } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import type { Product } from '../../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { getPublicStoreProducts, publicStoresApi } from '../../../../../api/stores/index.ts'
import type { PublicStore } from '../../../../../api/stores/types.ts'
import { NoticeComponent } from '../../../../../components/ui/notice/index.tsx'
import { OptionCardComponent } from '../../../../../components/ui/option-card/index.tsx'
import { QueryStateComponent } from '../../../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { WhatsappButtonComponent } from '../../../../../components/ui/whatsapp-button/index.tsx'
import { calculateCart } from '../../../../../domain/cart/index.ts'
import { OpeningMode } from '../../../../../domain/opening-hours/enums.ts'
import { describeDayIntervals, getZonedMoment } from '../../../../../domain/opening-hours/index.ts'
import { FULFILLMENT_LABELS, describeFulfillment } from '../../../../../domain/order-status/index.ts'
import { useCart, useCartStore } from '../../../../../stores/cart/index.ts'
import { OrderAsideComponent } from '../../-components/order-aside/index.tsx'
import { ProductCardComponent } from '../../-components/product-card/index.tsx'
import { StorePageHeadComponent } from '../../-components/store-page-head/index.tsx'
import './styles.css'
import type { StorefrontPageProps, StorefrontSearch, StorefrontSection } from './types.ts'

const block = 'storefront_page'

/** Mensagem inicial de quem ainda não fez pedido: só um "olá" com o nome da loja. */
const buildGreeting = (storeName: string): string => {
	return `Olá, vim pela página da ${storeName} no sistema Rendinha.`
}

/** Horário de hoje no fuso da loja, já considerando os modos "sempre aberta" e "fechada". */
const describeToday = (store: PublicStore): string => {
	const { mode, schedule } = store.openingHours
	if (mode === OpeningMode.OPEN) return 'Aberta o dia todo hoje'
	if (mode === OpeningMode.CLOSED) return 'Fechada por enquanto'
	const { weekday } = getZonedMoment(store.profile.timezone)
	return `Hoje: ${describeDayIntervals(schedule[weekday])}`
}

/** Bairro e cidade da loja, para o cliente saber de onde sai o pedido. */
const describeLocation = (store: PublicStore): string | null => {
	const address = store.profile.address
	if (!address) return null
	return [address.district, address.city].filter(Boolean).join(', ')
}

/** Seções do cardápio com o filtro de tag aplicado; produtos sem categoria vão para "Outros". */
const buildSections = (store: PublicStore, tag: string | undefined): StorefrontSection[] => {
	const matchesTag = (product: Product): boolean => !tag || product.tagIds.includes(tag)
	const sections = store.sections
		.map((section) => ({
			id: section.category.id,
			name: section.category.name,
			products: section.products.filter(matchesTag),
		}))
		.filter((section) => section.products.length > 0)
	const others = store.uncategorized.filter(matchesTag)
	if (others.length > 0) sections.push({ id: 'outros', name: 'Outros', products: others })

	return sections
}

const StorefrontPage = (_props: StorefrontPageProps): JSX.Element => {
	const { slug } = Route.useParams()
	const { tag } = Route.useSearch()
	const navigate = Route.useNavigate()
	const cart = useCart(slug)
	const addProduct = useCartStore((state) => state.addProduct)
	const setQuantity = useCartStore((state) => state.setQuantity)
	const removeProduct = useCartStore((state) => state.removeProduct)
	const setFulfillment = useCartStore((state) => state.setFulfillment)

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })

	const data = store.data
	const allProducts = data ? getPublicStoreProducts(data) : []
	const sections = data ? buildSections(data, tag) : []
	const usedTagIds = new Set(allProducts.flatMap((product) => product.tagIds))
	const usedTags = (data?.tags ?? []).filter((item) => usedTagIds.has(item.id))
	const hasProducts = allProducts.length > 0
	const location = data ? describeLocation(data) : null
	// modalidade guardada que a loja desligou depois não vale mais
	const fulfillment =
		data && cart.fulfillment && data.fulfillments.includes(cart.fulfillment) ? cart.fulfillment : null
	const totals = calculateCart(cart.lines, allProducts, fulfillment, null)

	const getQuantity = (productId: string): number => {
		return cart.lines.find((line) => line.productId === productId)?.quantity ?? 0
	}

	const selectTag = (tagId: string | undefined): void => {
		void navigate({ search: { tag: tagId }, replace: true, resetScroll: false })
	}

	return (
		<div className={block}>
			<QueryStateComponent
				isLoading={store.isLoading}
				error={store.error}
				isEmpty={false}
				emptyTitle=""
				skeletonRows={4}
				skeletonHeight={120}
				onRetry={() => void store.refetch()}
			>
				{data && (
					<>
						<StorePageHeadComponent
							storeName={data.profile.name}
							title={data.profile.menuPage.title}
							description={data.profile.menuPage.description}
							actions={
								<>
									<WhatsappButtonComponent
										phone={data.profile.phone}
										contactName={data.profile.name}
										message={buildGreeting(data.profile.name)}
										label="Falar com a loja"
									/>
									{data.servicesEnabled && (
										<Button
											variant="default"
											renderRoot={(props) => (
												<Link {...props} to="/loja/servicos/$slug" params={{ slug }} />
											)}
										>
											Agendar um serviço
										</Button>
									)}
								</>
							}
						>
							<div className={`${block}__status`}>
								<StatusBadgeComponent
									label={data.isOpen ? 'Aberta agora' : 'Fechada agora'}
									tone={data.isOpen ? 'ready' : 'stopped'}
								/>
								<span className={`${block}__hours`}>{describeToday(data)}</span>
								{location && <span className={`${block}__hours`}>{location}</span>}
							</div>
						</StorePageHeadComponent>

						<div className={`${block}__columns`}>
							<div className={`${block}__content`}>
								{!data.isOpen && hasProducts && (
									<NoticeComponent tone="warning">
										A loja está fechada agora. Dá para olhar o cardápio à vontade; os pedidos voltam
										quando ela abrir.
									</NoticeComponent>
								)}

								{data.fulfillments.length > 0 && (
									<section
										className={`${block}__fulfillment`}
										aria-labelledby={`${block}-fulfillment`}
									>
										<h2 className={`${block}__label`} id={`${block}-fulfillment`}>
											Como receber
										</h2>
										<div className={`${block}__options`}>
											{data.fulfillments.map((option) => (
												<OptionCardComponent
													key={option}
													compact
													title={FULFILLMENT_LABELS[option]}
													description={describeFulfillment(option, data.deliveryPricing)}
													selected={fulfillment === option}
													onSelect={() => setFulfillment(slug, option)}
												/>
											))}
										</div>
									</section>
								)}

								{hasProducts && (
									<nav className={`${block}__filters`} aria-label="Categorias e filtros">
										{sections.length > 1 && (
											<div className={`${block}__pills`}>
												{sections.map((section) => (
													<a
														key={section.id}
														className={`${block}__pill`}
														href={`#categoria-${section.id}`}
													>
														{section.name}
													</a>
												))}
											</div>
										)}
										{usedTags.length > 0 && (
											<div
												className={`${block}__pills`}
												role="group"
												aria-label="Filtrar por tag"
											>
												<span className={`${block}__filter_label`}>Filtrar:</span>
												{usedTags.map((item) => (
													<button
														key={item.id}
														type="button"
														className={`${block}__pill ${block}__pill--small`}
														aria-pressed={tag === item.id}
														onClick={() => selectTag(tag === item.id ? undefined : item.id)}
													>
														{item.name}
													</button>
												))}
											</div>
										)}
									</nav>
								)}

								{!hasProducts && (
									<div className={`${block}__empty`}>
										<h2 className={`${block}__subtitle`}>O cardápio ainda está sendo montado</h2>
										<p className={`${block}__text`}>
											Volte daqui a pouco ou fale com a loja pelo WhatsApp.
										</p>
									</div>
								)}

								{hasProducts && sections.length === 0 && (
									<div className={`${block}__empty`}>
										<h2 className={`${block}__subtitle`}>Nada com essa tag agora</h2>
										<Button variant="default" onClick={() => selectTag(undefined)}>
											Ver o cardápio inteiro
										</Button>
									</div>
								)}

								{sections.map((section) => (
									<section
										key={section.id}
										id={`categoria-${section.id}`}
										className={`${block}__section`}
									>
										<h2 className={`${block}__subtitle`}>{section.name}</h2>
										<div className={`${block}__grid`}>
											{section.products.map((product) => (
												<ProductCardComponent
													key={product.id}
													product={product}
													tags={data.tags}
													quantity={getQuantity(product.id)}
													disabled={!data.isOpen}
													onAdd={() => addProduct(slug, product.id)}
													onChangeQuantity={(quantity) =>
														setQuantity(slug, product.id, quantity)
													}
													onRemove={() => removeProduct(slug, product.id)}
												/>
											))}
										</div>
									</section>
								))}
							</div>

							<OrderAsideComponent
								slug={slug}
								totals={totals}
								isOpen={data.isOpen}
								fulfillmentLabel={fulfillment ? FULFILLMENT_LABELS[fulfillment] : undefined}
								onChangeQuantity={(productId, quantity) => setQuantity(slug, productId, quantity)}
								onRemove={(productId) => removeProduct(slug, productId)}
							/>
						</div>
					</>
				)}
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/loja/_store/cardapio/$slug/')({
	validateSearch: (search: Record<string, unknown>): StorefrontSearch => ({
		tag: typeof search.tag === 'string' ? search.tag : undefined,
	}),
	component: StorefrontPage,
})
