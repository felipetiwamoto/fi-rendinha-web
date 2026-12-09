import type { JSX } from 'react'
import { formatMoney } from '../../domain/money/index.ts'
import './styles.css'
import type { CartTotalsComponentProps } from './types.ts'

const block = 'cart_totals_component'

/** Subtotal, taxa e total estimados do carrinho. O valor final é recalculado pela loja ao enviar. */
export const CartTotalsComponent = ({ totals }: CartTotalsComponentProps): JSX.Element => {
	return (
		<dl className={block}>
			<div className={`${block}__row`}>
				<dt>Subtotal</dt>
				<dd className="num">{formatMoney(totals.subtotalCents)}</dd>
			</div>
			{totals.deliveryFeePending && (
				<div className={`${block}__row`}>
					<dt>Taxa de entrega</dt>
					<dd>calculada pelo endereço</dd>
				</div>
			)}
			{totals.deliveryFeeCents > 0 && (
				<div className={`${block}__row`}>
					<dt>Taxa de entrega</dt>
					<dd className="num">{formatMoney(totals.deliveryFeeCents)}</dd>
				</div>
			)}
			<div className={`${block}__row ${block}__row--total`}>
				<dt>{totals.deliveryFeePending ? 'Total sem a entrega' : 'Total'}</dt>
				<dd className="num">{formatMoney(totals.totalCents)}</dd>
			</div>
		</dl>
	)
}
