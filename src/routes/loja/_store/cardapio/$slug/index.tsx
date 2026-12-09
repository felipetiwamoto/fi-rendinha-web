import { Alert, Button, Chip, Group, Modal } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import type { Product } from '../../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { publicStoresApi } from '../../../../../api/stores/index.ts'
import type { PublicStore } from '../../../../../api/stores/types.ts'
import { StoreQrCodeComponent } from '../../../../../components/store-qr-code/index.tsx'
import { QueryStateComponent } from '../../../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { describeDeliveryPricing } from '../../../../../domain/delivery-fee/index.ts'
import { OpeningMode } from '../../../../../domain/opening-hours/enums.ts'
import { describeDayIntervals, getZonedMoment } from '../../../../../domain/opening-hours/index.ts'
import { Fulfillment } from '../../../../../domain/order-status/enums.ts'
import { FULFILLMENT_LABELS } from '../../../../../domain/order-status/index.ts'
import { formatPhone } from '../../../../../domain/whatsapp/index.ts'
import { buildStoreUrl, formatDeliveryAddress } from '../../../../../utils/format/index.ts'
import { useCart, useCartStore } from '../../../../../stores/cart/index.ts'
import { ProductCardComponent } from '../../-components/product-card/index.tsx'
import { StorePageHeadComponent } from '../../-components/store-page-head/index.tsx'
import './styles.css'
import type { StorefrontPageProps, StorefrontSearch } from './types.ts'

const block = 'storefront_page'

/** Horário de hoje no fuso da loja, já considerando os modos "sempre aberta" e "fechada". */
const describeToday = (store: PublicStore): string => {
	const { mode, schedule } = store.openingHours
	if (mode === OpeningMode.OPEN) return 'Aberta o dia todo hoje'
	if (mode === OpeningMode.CLOSED) return 'Fechada por enquanto'
	const { weekday } = getZonedMoment(store.profile.timezone)
	return `Hoje: ${describeDayIntervals(schedule[weekday])}`
}

const describeFulfillments = (store: PublicStore): string => {
	return store.fulfillments
		.map((fulfillment) => {
			const label = FULFILLMENT_LABELS[fulfillment]
			if (fulfillment !== Fulfillment.DELIVERY) return label
			return `${label} (${describeDeliveryPricing(store.deliveryPricing)})`
		})
		.join(', ')
}

const StorefrontPage = (_props: StorefrontPageProps): JSX.Element => {
	const [isQrCodeOpen, setIsQrCodeOpen] = useState<boolean>(false)

	const { slug } = Route.useParams()
	const { tag } = Route.useSearch()
	const navigate = Route.useNavigate()
	const cart = useCart(slug)
	const addProduct = useCartStore((state) => state.addProduct)
	const setQuantity = useCartStore((state) => state.setQuantity)
	const removeProduct = useCartStore((state) => state.removeProduct)

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })

	const data = store.data
	const matchesTag = (product: Product): boolean => !tag || product.tagIds.includes(tag)
	const sections = (data?.sections ?? [])
		.map((section) => ({ ...section, products: section.products.filter(matchesTag) }))
		.filter((section) => section.products.length > 0)
	if (data && data.uncategorized.some(matchesTag))
		sections.push({ category: { id: 'outros', name: 'Outros' }, products: data.uncategorized.filter(matchesTag) })

	const usedTagIds = new Set(
		[...(data?.sections.flatMap((section) => section.products) ?? []), ...(data?.uncategorized ?? [])].flatMap(
			(product) => product.tagIds,
		),
	)
	const usedTags = (data?.tags ?? []).filter((item) => usedTagIds.has(item.id))
	const hasProducts = (data?.sections.length ?? 0) > 0 || (data?.uncategorized.length ?? 0) > 0

	const getQuantity = (productId: string): number => {
		return cart.lines.find((line) => line.productId === productId)?.quantity ?? 0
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
							title={data.profile.menuPage.title}
							description={data.profile.menuPage.description}
						>
							<div className={`${block}__status`}>
								<StatusBadgeComponent
									label={data.isOpen ? 'Aberta agora' : 'Fechada agora'}
									tone={data.isOpen ? 'ready' : 'stopped'}
								/>
								<span className={`${block}__hours`}>{describeToday(data)}</span>
							</div>
							<dl className={`${block}__facts`}>
								<div className={`${block}__fact`}>
									<dt className={`${block}__label`}>Como receber</dt>
									<dd>{describeFulfillments(data)}</dd>
								</div>
								{data.profile.address && (
									<div className={`${block}__fact`}>
										<dt className={`${block}__label`}>Endereço</dt>
										<dd>{formatDeliveryAddress(data.profile.address)}</dd>
									</div>
								)}
								<div className={`${block}__fact`}>
									<dt className={`${block}__label`}>Telefone</dt>
									<dd className="figure_mono">{formatPhone(data.profile.phone)}</dd>
								</div>
							</dl>
							{data.servicesEnabled && (
								<Button
									className={`${block}__services`}
									renderRoot={(props) => (
										<Link {...props} to="/loja/servicos/$slug" params={{ slug }} />
									)}
									variant="default"
								>
									Agendar um serviço
								</Button>
							)}
							<Button variant="subtle" size="xs" onClick={() => setIsQrCodeOpen(true)}>
								QR code do cardápio
							</Button>
							<Modal
								opened={isQrCodeOpen}
								onClose={() => setIsQrCodeOpen(false)}
								title="Cardápio no celular"
								centered
							>
								<StoreQrCodeComponent
									url={buildStoreUrl(data.profile.publicSlug)}
									fileName={`qrcode-${data.profile.publicSlug}`}
								/>
							</Modal>
						</StorePageHeadComponent>

						{!data.isOpen && hasProducts && (
							<Alert className={`${block}__closed`} color="gray">
								A loja está fechada agora. Dá para olhar o cardápio à vontade; os pedidos voltam quando
								ela abrir.
							</Alert>
						)}

						{usedTags.length > 0 && (
							<Chip.Group
								value={tag ?? ''}
								onChange={(value) =>
									void navigate({
										search: { tag: value && value !== tag ? value : undefined },
										replace: true,
									})
								}
							>
								<Group className={`${block}__filters`} gap="xs" aria-label="Filtrar por tag">
									{usedTags.map((item) => (
										<Chip key={item.id} value={item.id} size="sm" variant="outline">
											{item.name}
										</Chip>
									))}
								</Group>
							</Chip.Group>
						)}

						{!hasProducts && (
							<div className={`${block}__empty`}>
								<h2 className={`${block}__subtitle`}>O cardápio ainda está sendo montado</h2>
								<p className={`${block}__text`}>
									Volte daqui a pouco ou fale com a loja pelo telefone acima.
								</p>
							</div>
						)}

						{hasProducts && sections.length === 0 && (
							<div className={`${block}__empty`}>
								<h2 className={`${block}__subtitle`}>Nada com essa tag agora</h2>
								<Button variant="default" onClick={() => void navigate({ search: {}, replace: true })}>
									Ver o cardápio inteiro
								</Button>
							</div>
						)}

						{sections.map((section) => (
							<section key={section.category.id} className={`${block}__section`}>
								<h2 className={`${block}__subtitle`}>{section.category.name}</h2>
								<div className={`${block}__grid`}>
									{section.products.map((product) => (
										<ProductCardComponent
											key={product.id}
											product={product}
											tags={data.tags}
											quantity={getQuantity(product.id)}
											disabled={!data.isOpen}
											onAdd={() => addProduct(slug, product.id)}
											onChangeQuantity={(quantity) => setQuantity(slug, product.id, quantity)}
											onRemove={() => removeProduct(slug, product.id)}
										/>
									))}
								</div>
							</section>
						))}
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
