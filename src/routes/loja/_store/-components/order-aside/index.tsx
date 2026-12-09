import { Button } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { CartTotalsComponent } from '../../../../../components/cart-totals/index.tsx'
import { QuantityStepperComponent } from '../../../../../components/ui/quantity-stepper/index.tsx'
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
	onChangeQuantity,
	onRemove,
}: OrderAsideComponentProps): JSX.Element => {
	const count = totals.items.reduce((sum, item) => sum + item.quantity, 0)

	return (
		<>
			<aside className={`${block}__panel`} aria-label="Seu pedido">
				<h2 className={`${block}__title`}>Seu pedido</h2>
				{totals.items.length === 0 && (
					<p className={`${block}__empty`}>Escolha no cardápio: o que você adicionar aparece aqui.</p>
				)}
				{totals.items.length > 0 && (
					<>
						<ul className={`${block}__list`}>
							{totals.items.map((item) => (
								<li key={item.product.id} className={`${block}__item`}>
									<span className={`${block}__name`}>{item.product.name}</span>
									<span className={`${block}__price`}>{formatMoney(item.subtotalCents)}</span>
									<QuantityStepperComponent
										value={item.quantity}
										max={MAX_QUANTITY}
										itemName={item.product.name}
										size="sm"
										onChange={(quantity) => onChangeQuantity(item.product.id, quantity)}
										onRemove={() => onRemove(item.product.id)}
									/>
								</li>
							))}
						</ul>
						<CartTotalsComponent totals={totals} />
						<Button
							size="lg"
							fullWidth
							disabled={!isOpen}
							renderRoot={(props) => <Link {...props} to="/loja/carrinho/$slug" params={{ slug }} />}
						>
							{isOpen ? 'Continuar' : 'Loja fechada agora'}
						</Button>
					</>
				)}
			</aside>

			{count > 0 && (
				<div className={`${block}__bar`}>
					<Button
						size="lg"
						fullWidth
						renderRoot={(props) => <Link {...props} to="/loja/carrinho/$slug" params={{ slug }} />}
					>
						<span className={`${block}__bar_content`}>
							<span>Ver carrinho, {formatItemCount(count)}</span>
							<span className={`${block}__bar_total`}>{formatMoney(totals.subtotalCents)}</span>
						</span>
					</Button>
				</div>
			)}
		</>
	)
}
