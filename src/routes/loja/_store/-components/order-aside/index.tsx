import { Button } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { QuantityStepperComponent } from '../../../../../components/ui/quantity-stepper/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { MAX_QUANTITY } from '../../../../../stores/cart/index.ts'
import { formatItemCount } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { OrderAsideComponentProps } from './types.ts'

const block = 'order_aside_component'

/**
 * "Seu pedido" ao lado do cardápio no computador; no celular vira a barra "Ver carrinho" presa
 * embaixo da tela, para o cliente não perder o que já escolheu.
 */
export const OrderAsideComponent = ({
	slug,
	totals,
	isOpen,
	fulfillmentLabel,
	onChangeQuantity,
	onRemove,
}: OrderAsideComponentProps): JSX.Element => {
	const count = totals.items.reduce((sum, item) => sum + item.quantity, 0)
	const hasItems = totals.items.length > 0

	return (
		<>
			<aside className={`${block}__panel`} aria-label="Seu pedido">
				<div className={`${block}__header`}>
					<h2 className={`${block}__title`}>Seu pedido</h2>
					{fulfillmentLabel && <StatusBadgeComponent label={fulfillmentLabel} tone="neutral" />}
				</div>

				{!hasItems && <p className={`${block}__empty`}>Seu carrinho está vazio. Toque no + de um produto.</p>}

				{hasItems && (
					<>
						<ul className={`${block}__list`}>
							{totals.items.map((item) => (
								<li key={item.product.id} className={`${block}__item`}>
									<QuantityStepperComponent
										value={item.quantity}
										max={MAX_QUANTITY}
										itemName={item.product.name}
										size="sm"
										onChange={(quantity) => onChangeQuantity(item.product.id, quantity)}
										onRemove={() => onRemove(item.product.id)}
									/>
									<span className={`${block}__name`}>{item.product.name}</span>
									<span className={`${block}__price`}>{formatMoney(item.subtotalCents)}</span>
								</li>
							))}
						</ul>
						<div className={`${block}__subtotal`}>
							<span>Subtotal</span>
							<span className={`${block}__price`}>{formatMoney(totals.subtotalCents)}</span>
						</div>
						<Button
							size="lg"
							fullWidth
							disabled={!isOpen}
							renderRoot={(props) => <Link {...props} to="/loja/carrinho/$slug" params={{ slug }} />}
						>
							{isOpen ? `Continuar, ${formatItemCount(count)}` : 'Loja fechada agora'}
						</Button>
						<p className={`${block}__hint`}>
							Sem pagamento por aqui. Você combina com a loja pelo WhatsApp.
						</p>
					</>
				)}
			</aside>

			{count > 0 && (
				<div className={`${block}__bar`}>
					<Button
						size="lg"
						fullWidth
						classNames={{ inner: `${block}__bar_inner`, label: `${block}__bar_label` }}
						renderRoot={(props) => <Link {...props} to="/loja/carrinho/$slug" params={{ slug }} />}
					>
						<span className={`${block}__bar_content`}>
							<span>Ver carrinho</span>
							<span>
								{formatItemCount(count)},{' '}
								<span className={`${block}__bar_total`}>{formatMoney(totals.subtotalCents)}</span>
							</span>
						</span>
					</Button>
				</div>
			)}
		</>
	)
}
