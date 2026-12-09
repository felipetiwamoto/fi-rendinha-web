import { Alert, Button, Radio, Stack } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { getPublicStoreProducts, publicStoresApi } from '../../../../../api/stores/index.ts'
import { CartTotalsComponent } from '../../../../../components/cart-totals/index.tsx'
import { QueryStateComponent } from '../../../../../components/ui/query-state/index.tsx'
import { QuantityStepperComponent } from '../../../../../components/ui/quantity-stepper/index.tsx'
import { calculateCart } from '../../../../../domain/cart/index.ts'
import { describeDeliveryPricing } from '../../../../../domain/delivery-fee/index.ts'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { Fulfillment } from '../../../../../domain/order-status/enums.ts'
import { FULFILLMENT_LABELS } from '../../../../../domain/order-status/index.ts'
import { MAX_QUANTITY, useCart, useCartStore } from '../../../../../stores/cart/index.ts'
import './styles.css'
import type { CartPageProps } from './types.ts'

const block = 'cart_page'

const CartPage = (_props: CartPageProps): JSX.Element => {
	const { slug } = Route.useParams()
	const cart = useCart(slug)
	const setQuantity = useCartStore((state) => state.setQuantity)
	const removeProduct = useCartStore((state) => state.removeProduct)
	const setFulfillment = useCartStore((state) => state.setFulfillment)

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })

	const data = store.data
	// modalidade guardada que a loja desligou depois não vale mais
	const fulfillment =
		data && cart.fulfillment && data.fulfillments.includes(cart.fulfillment) ? cart.fulfillment : null
	const totals = calculateCart(
		cart.lines,
		data ? getPublicStoreProducts(data) : [],
		fulfillment,
		// a taxa depende da distância até o endereço, que só aparece no checkout
		null,
	)
	const canCheckout = Boolean(data?.isOpen) && totals.items.length > 0 && fulfillment !== null

	return (
		<div className={block}>
			<h1 className={`${block}__title`}>Seu carrinho</h1>

			<QueryStateComponent
				isLoading={store.isLoading}
				error={store.error}
				isEmpty={cart.lines.length === 0}
				emptyTitle="O carrinho está vazio"
				emptyDescription="Escolha o que quiser no cardápio; o carrinho fica guardado neste navegador."
				emptyAction={
					<Button renderRoot={(props) => <Link {...props} to="/loja/cardapio/$slug" params={{ slug }} />}>
						Ver o cardápio
					</Button>
				}
				onRetry={() => void store.refetch()}
			>
				{data && (
					<div className={`${block}__layout`}>
						<section className={`${block}__items`} aria-label="Itens">
							{totals.unavailableProductIds.length > 0 && (
								<Alert color="gray" mb="md">
									{totals.unavailableProductIds.length === 1
										? 'Um produto saiu do cardápio e foi deixado de fora.'
										: `${totals.unavailableProductIds.length} produtos saíram do cardápio e foram deixados de fora.`}{' '}
									<Button
										variant="subtle"
										size="compact-sm"
										onClick={() =>
											totals.unavailableProductIds.forEach((productId) =>
												removeProduct(slug, productId),
											)
										}
									>
										Tirar do carrinho
									</Button>
								</Alert>
							)}
							<ul className={`${block}__list`}>
								{totals.items.map((item) => (
									<li key={item.product.id} className={`${block}__item`}>
										<div className={`${block}__content`}>
											<p className={`${block}__name`}>{item.product.name}</p>
											<p className={`${block}__unit num`}>
												{formatMoney(item.product.priceCents)} cada
											</p>
										</div>
										<QuantityStepperComponent
											value={item.quantity}
											max={MAX_QUANTITY}
											itemName={item.product.name}
											onChange={(quantity) => setQuantity(slug, item.product.id, quantity)}
											onRemove={() => removeProduct(slug, item.product.id)}
										/>
										<p className={`${block}__subtotal num`}>{formatMoney(item.subtotalCents)}</p>
									</li>
								))}
							</ul>
							<Button
								renderRoot={(props) => <Link {...props} to="/loja/cardapio/$slug" params={{ slug }} />}
								variant="subtle"
								mt="sm"
							>
								Continuar comprando
							</Button>
						</section>

						<aside className={`${block}__summary`}>
							<Radio.Group
								label="Como você quer receber?"
								value={fulfillment ?? ''}
								onChange={(value) => setFulfillment(slug, value as Fulfillment)}
							>
								<Stack gap="xs" mt="xs">
									{data.fulfillments.map((option) => (
										<Radio
											key={option}
											value={option}
											label={FULFILLMENT_LABELS[option]}
											description={
												option === Fulfillment.DELIVERY
													? describeDeliveryPricing(data.deliveryPricing)
													: undefined
											}
										/>
									))}
								</Stack>
							</Radio.Group>

							<CartTotalsComponent totals={totals} />

							{!data.isOpen && (
								<Alert color="gray">
									A loja está fechada agora. O pedido pode ser enviado quando ela abrir.
								</Alert>
							)}

							<Button
								renderRoot={(props) => <Link {...props} to="/loja/finalizar/$slug" params={{ slug }} />}
								size="md"
								fullWidth
								disabled={!canCheckout}
							>
								Finalizar pedido
							</Button>
							{data.isOpen && fulfillment === null && totals.items.length > 0 && (
								<p className={`${block}__hint`}>Escolha como quer receber para continuar.</p>
							)}
						</aside>
					</div>
				)}
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/loja/_store/carrinho/$slug/')({ component: CartPage })
