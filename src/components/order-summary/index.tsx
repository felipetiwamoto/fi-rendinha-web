import type { JSX } from 'react'
import { formatMoney } from '../../domain/money/index.ts'
import { FULFILLMENT_LABELS } from '../../domain/order-status/index.ts'
import { formatDeliveryAddress } from '../../utils/format/index.ts'
import './styles.css'
import type { OrderSummaryComponentProps } from './types.ts'

const block = 'order_summary_component'

/** Itens, totais e modalidade do pedido, a partir da cópia gravada na compra. Loja e cliente veem igual. */
export const OrderSummaryComponent = ({ order, showFulfillment = true }: OrderSummaryComponentProps): JSX.Element => {
	return (
		<div className={block}>
			<ul className={`${block}__list`}>
				{order.items.map((item) => (
					<li key={item.productId} className={`${block}__item`}>
						<span className={`${block}__quantity num`}>{item.quantity}x</span>
						<span className={`${block}__name`}>{item.name}</span>
						<span className={`${block}__price num`}>{formatMoney(item.subtotalCents)}</span>
					</li>
				))}
			</ul>

			<dl className={`${block}__totals`}>
				<div className={`${block}__total_row`}>
					<dt>Subtotal</dt>
					<dd className="num">{formatMoney(order.subtotalCents)}</dd>
				</div>
				{order.deliveryFeeCents > 0 && (
					<div className={`${block}__total_row`}>
						<dt>
							Taxa de entrega
							{order.deliveryDistanceKm !== null && (
								<span className="num"> ({order.deliveryDistanceKm.toLocaleString('pt-BR')} km)</span>
							)}
						</dt>
						<dd className="num">{formatMoney(order.deliveryFeeCents)}</dd>
					</div>
				)}
				<div className={`${block}__total_row ${block}__total_row--grand`}>
					<dt>Total</dt>
					<dd className="num">{formatMoney(order.totalCents)}</dd>
				</div>
			</dl>

			{showFulfillment && (
				<dl className={`${block}__details`}>
					<div className={`${block}__detail`}>
						<dt className={`${block}__label`}>Modalidade</dt>
						<dd>{FULFILLMENT_LABELS[order.fulfillment]}</dd>
					</div>
					{order.deliveryAddress && (
						<div className={`${block}__detail`}>
							<dt className={`${block}__label`}>Entregar em</dt>
							<dd>{formatDeliveryAddress(order.deliveryAddress)}</dd>
						</div>
					)}
				</dl>
			)}
		</div>
	)
}
