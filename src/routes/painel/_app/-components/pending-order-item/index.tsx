import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { StatusActionsComponent } from '../../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { WhatsappButtonComponent } from '../../../../../components/ui/whatsapp-button/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { Viewer, type OrderAction } from '../../../../../domain/order-status/enums.ts'
import {
	FULFILLMENT_LABELS,
	getOrderActionPresentation,
	getOrderActions,
} from '../../../../../domain/order-status/index.ts'
import { buildStoreToCustomerMessage } from '../../../../../domain/whatsapp/index.ts'
import { formatItemsSummary, formatTimeAgo } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { PendingOrderItemComponentProps } from './types.ts'

const block = 'pending_order_item_component'

/** Um pedido esperando a loja: quem, o quê, quanto, e os botões para aceitar ou recusar ali mesmo. */
export const PendingOrderItemComponent = ({ order, onAct }: PendingOrderItemComponentProps): JSX.Element => {
	const actions = getOrderActions(order.status, Viewer.STORE).map((action) => ({
		key: action,
		...getOrderActionPresentation(action, order.fulfillment),
	}))

	return (
		<div className={block}>
			<div className={`${block}__content`}>
				<div className={`${block}__heading`}>
					<Link className={`${block}__number`} to="/painel/pedidos/$orderId" params={{ orderId: order.id }}>
						#{order.number}
					</Link>
					<span className={`${block}__customer`}>{order.customer.name}</span>
					<StatusBadgeComponent label={FULFILLMENT_LABELS[order.fulfillment]} tone="neutral" />
					<span className={`${block}__time`}>{formatTimeAgo(order.createdAt)}</span>
				</div>
				<span className={`${block}__items`}>{formatItemsSummary(order.items)}</span>
			</div>
			<span className={`${block}__total`}>{formatMoney(order.totalCents)}</span>
			<div className={`${block}__actions`}>
				<WhatsappButtonComponent
					iconOnly
					phone={order.customer.phone}
					contactName={order.customer.name}
					message={buildStoreToCustomerMessage({
						customerName: order.customer.name,
						storeName: order.storeName,
					})}
				/>
				<StatusActionsComponent
					actions={actions}
					size="md"
					confirmText={`${order.customer.name} vai ver essa mudança no pedido ${order.number}. Não dá para desfazer.`}
					onAct={(action) => onAct(order, action as OrderAction)}
				/>
			</div>
		</div>
	)
}
