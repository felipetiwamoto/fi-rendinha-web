import { Alert, Button, Skeleton, Stack } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { AccountType } from '../../../../../api/auth/enums.ts'
import { authApi } from '../../../../../api/auth/index.ts'
import { customerProfileApi } from '../../../../../api/customer-profile/index.ts'
import type { CustomerProfile } from '../../../../../api/customer-profile/types.ts'
import { customerOrdersApi } from '../../../../../api/orders/index.ts'
import type { DeliveryAddress } from '../../../../../api/orders/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { getPublicStoreProducts, publicStoresApi } from '../../../../../api/stores/index.ts'
import { CartTotalsComponent } from '../../../../../components/cart-totals/index.tsx'
import { DeliveryAddressFieldsComponent } from '../../../../../components/delivery-address-fields/index.tsx'
import { PhoneInputComponent } from '../../../../../components/ui/phone-input/index.tsx'
import { BackLinkComponent } from '../../../../../components/ui/back-link/index.tsx'
import { NoticeComponent } from '../../../../../components/ui/notice/index.tsx'
import { QueryStateComponent } from '../../../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { useDebouncedValue } from '@mantine/hooks'
import { calculateCart } from '../../../../../domain/cart/index.ts'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { Fulfillment } from '../../../../../domain/order-status/enums.ts'
import { FULFILLMENT_LABELS } from '../../../../../domain/order-status/index.ts'
import { useCart, useCartStore } from '../../../../../stores/cart/index.ts'
import { hasSession } from '../../../../../stores/session/index.ts'
import {
	EMPTY_DELIVERY_ADDRESS,
	collectFieldErrors,
	deliveryAddressSchema,
	phoneSchema,
} from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import './styles.css'
import type { CheckoutFormComponentProps, CheckoutPageProps } from './types.ts'

const block = 'checkout_page'

const CheckoutFormComponent = ({ slug, store, profile }: CheckoutFormComponentProps): JSX.Element => {
	const cart = useCart(slug)
	const clearCart = useCartStore((state) => state.clear)
	const [phone, setPhone] = useState<string>(profile.phone)
	const [address, setAddress] = useState<DeliveryAddress>(profile.address ?? EMPTY_DELIVERY_ADDRESS)
	const [submitted, setSubmitted] = useState<boolean>(false)
	const queryClient = useQueryClient()
	const navigate = useNavigate()

	// espera a pessoa parar de digitar antes de calcular a distância
	const [debouncedAddress] = useDebouncedValue<DeliveryAddress>(address, 600)

	const fulfillment = cart.fulfillment && store.fulfillments.includes(cart.fulfillment) ? cart.fulfillment : null
	const isDelivery = fulfillment === Fulfillment.DELIVERY
	const parsedAddress = deliveryAddressSchema.safeParse(debouncedAddress)

	const quote = useQuery({
		queryKey: queryKeys.deliveryQuote(slug, JSON.stringify(parsedAddress.data ?? null)),
		queryFn: () => publicStoresApi.quoteDelivery(slug, parsedAddress.data ?? EMPTY_DELIVERY_ADDRESS),
		enabled: isDelivery && parsedAddress.success,
		retry: false,
	})

	const totals = calculateCart(cart.lines, getPublicStoreProducts(store), fulfillment, quote.data?.feeCents ?? null)

	const phoneError = phoneSchema.safeParse(phone).error?.issues[0]?.message
	const addressErrors = collectFieldErrors<keyof DeliveryAddress>(deliveryAddressSchema.safeParse(address).error)
	const hasErrors = Boolean(phoneError) || (isDelivery && Object.keys(addressErrors).length > 0)
	// com entrega, só envia com a taxa calculada para o endereço que está na tela
	const isQuoteReady = !isDelivery || (quote.isSuccess && debouncedAddress === address)

	const create = useMutation({
		mutationFn: customerOrdersApi.create,
		onSuccess: async (order) => {
			clearCart(slug)
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.customerOrders }),
				queryClient.invalidateQueries({ queryKey: queryKeys.customerProfile }),
			])
			showSuccessNotification(`Pedido ${order.number} enviado para ${order.storeName}.`)
			void navigate({ to: '/conta/pedidos/$orderId', params: { orderId: order.id } })
		},
	})

	if (!fulfillment || totals.items.length === 0) {
		return (
			<div className={`${block}__blocked`}>
				<p>Falta escolher os produtos ou a forma de receber.</p>
				<Button renderRoot={(props) => <Link {...props} to="/loja/carrinho/$slug" params={{ slug }} />}>
					Voltar ao carrinho
				</Button>
			</div>
		)
	}

	const submit = (): void => {
		setSubmitted(true)
		if (hasErrors || !isQuoteReady) return
		create.mutate({
			storeSlug: slug,
			fulfillment,
			items: totals.items.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
			customerPhone: phone.replace(/\D/g, ''),
			deliveryAddress: isDelivery ? deliveryAddressSchema.parse(address) : null,
		})
	}

	return (
		<form
			className={`${block}__layout`}
			onSubmit={(event) => {
				event.preventDefault()
				submit()
			}}
			noValidate
		>
			<Stack gap="lg">
				<section className={`${block}__section`}>
					<h2 className={`${block}__subtitle`}>Seus dados</h2>
					<p className={`${block}__text`}>
						Pedido em nome de <strong>{profile.name}</strong>.
					</p>
					<PhoneInputComponent
						label="WhatsApp"
						description="A loja fala com você por aqui se precisar."
						value={phone}
						onChange={setPhone}
						error={submitted ? phoneError : undefined}
					/>
				</section>

				{isDelivery && (
					<section className={`${block}__section`}>
						<h2 className={`${block}__subtitle`}>Onde entregar</h2>
						<DeliveryAddressFieldsComponent
							value={address}
							errors={submitted ? addressErrors : {}}
							onChange={setAddress}
						/>
						{quote.isFetching && <p className={`${block}__hint`}>Calculando a distância até a loja...</p>}
						{!quote.isFetching && quote.data && (
							<p className={`${block}__text`}>
								Uns <span className="num">{quote.data.distanceKm.toLocaleString('pt-BR')} km</span> até
								a loja: taxa de entrega de{' '}
								<span className="num">{formatMoney(quote.data.feeCents)}</span>.
							</p>
						)}
						{!quote.isFetching && quote.error && <Alert color="red">{quote.error.message}</Alert>}
					</section>
				)}
			</Stack>

			<aside className={`${block}__summary`}>
				<div className={`${block}__summary_header`}>
					<h2 className={`${block}__summary_title`}>{store.profile.name}</h2>
					<StatusBadgeComponent label={FULFILLMENT_LABELS[fulfillment]} tone="neutral" />
				</div>
				<ul className={`${block}__list`}>
					{totals.items.map((item) => (
						<li key={item.product.id} className={`${block}__item`}>
							<span className={`${block}__quantity`}>{item.quantity}×</span>
							<span className={`${block}__name`}>{item.product.name}</span>
							<span className={`${block}__price`}>{formatMoney(item.subtotalCents)}</span>
						</li>
					))}
				</ul>
				<CartTotalsComponent totals={totals} />
				{create.error && <Alert color="red">{create.error.message}</Alert>}
				<Button
					type="submit"
					size="md"
					fullWidth
					loading={create.isPending}
					disabled={!store.isOpen || (isDelivery && quote.isError)}
				>
					Enviar pedido
				</Button>
				<p className={`${block}__hint`}>
					A loja confere preços e disponibilidade ao receber. Você acompanha tudo em Meus pedidos.
				</p>
				<NoticeComponent tone="success">
					A loja recebe seu pedido e combina o pagamento com você pelo WhatsApp. Nada é cobrado por aqui.
				</NoticeComponent>
			</aside>
		</form>
	)
}

const CheckoutPage = (_props: CheckoutPageProps): JSX.Element => {
	const { slug } = Route.useParams()

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })
	const account = useQuery({ queryKey: queryKeys.authAccount(AccountType.CUSTOMER), queryFn: authApi.customer.me })
	const profile = useQuery({
		queryKey: queryKeys.customerProfile,
		queryFn: (): Promise<CustomerProfile> => customerProfileApi.get(),
		enabled: account.isSuccess,
	})

	const error = store.error ?? account.error ?? profile.error

	return (
		<div className={block}>
			<BackLinkComponent label="Seu pedido" to="/loja/carrinho/$slug" params={{ slug }} />
			<h1 className={`${block}__title`}>Finalizar pedido</h1>
			<QueryStateComponent
				isLoading={store.isLoading || account.isLoading || profile.isLoading}
				error={error}
				isEmpty={false}
				emptyTitle=""
				onRetry={() => void Promise.all([store.refetch(), account.refetch(), profile.refetch()])}
			>
				{store.data && !store.data.isOpen && (
					<Alert color="gray" mb="md">
						A loja fechou enquanto você escolhia. O pedido pode ser enviado quando ela abrir de novo.
					</Alert>
				)}
				{store.data && profile.data ? (
					<CheckoutFormComponent slug={slug} store={store.data} profile={profile.data} />
				) : (
					<Skeleton height={360} radius="md" />
				)}
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/loja/_store/finalizar/$slug/')({
	// o carrinho não exige login; enviar o pedido exige. Depois do login a pessoa volta para cá.
	beforeLoad: ({ location }) => {
		if (!hasSession(AccountType.CUSTOMER)) throw redirect({ to: '/entrar', search: { redirect: location.href } })
	},
	component: CheckoutPage,
})
