import { Drawer, Stack } from '@mantine/core'
import type { JSX } from 'react'
import { OrderSummaryComponent } from '../../../../../components/order-summary/index.tsx'
import { StatusActionsComponent } from '../../../../../components/ui/status-actions/index.tsx'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { StatusHistoryComponent } from '../../../../../components/ui/status-history/index.tsx'
import { WhatsappButtonComponent } from '../../../../../components/ui/whatsapp-button/index.tsx'
import { Viewer, type OrderAction } from '../../../../../domain/order-status/enums.ts'
import {
	getOrderActionPresentation,
	getOrderActions,
	getOrderStatusPresentation,
} from '../../../../../domain/order-status/index.ts'
import { buildStoreToCustomerMessage, formatPhone } from '../../../../../domain/whatsapp/index.ts'
import { formatDateTime } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { OrderDetailComponentProps, OrderDetailContentComponentProps } from './types.ts'

const block = 'order_detail_component'

const OrderDetailContentComponent = ({ order, onAct }: OrderDetailContentComponentProps): JSX.Element => {
	const status = getOrderStatusPresentation(order.status, order.fulfillment, Viewer.STORE)
	const actions = getOrderActions(order.status, Viewer.STORE).map((action) => ({
		key: action,
		...getOrderActionPresentation(action, order.fulfillment),
	}))
	const history = order.history.map((event) => ({
		label: getOrderStatusPresentation(event.status, order.fulfillment, Viewer.STORE).label,
		actorName: event.actorName,
		createdAt: event.createdAt,
	}))

	return (
		<Stack gap="lg">
			<div className={`${block}__header`}>
				<StatusBadgeComponent label={status.label} tone={status.tone} />
				<p className={`${block}__date`}>
					Feito em <span className="figure_mono">{formatDateTime(order.createdAt)}</span>
				</p>
			</div>

			<StatusActionsComponent
				actions={actions}
				confirmText={`${order.customer.name} vai ver essa mudança no pedido ${order.number}. Não dá para desfazer.`}
				onAct={(action) => onAct(order, action as OrderAction)}
			/>

			<section className={`${block}__section`}>
				<h3 className={`${block}__title`}>Cliente</h3>
				<p className={`${block}__text`}>{order.customer.name}</p>
				<p className={`${block}__text figure_mono`}>{formatPhone(order.customer.phone)}</p>
				<div className={`${block}__contact`}>
					<WhatsappButtonComponent
						phone={order.customer.phone}
						message={buildStoreToCustomerMessage({
							customerName: order.customer.name,
							storeName: order.storeName,
						})}
						label="Chamar no WhatsApp"
						size="sm"
					/>
				</div>
			</section>

			<section className={`${block}__section`}>
				<h3 className={`${block}__title`}>Pedido</h3>
				<OrderSummaryComponent order={order} />
			</section>

			<section className={`${block}__section`}>
				<h3 className={`${block}__title`}>Histórico</h3>
				<StatusHistoryComponent events={history} />
			</section>
		</Stack>
	)
}

/** Gaveta com o pedido inteiro: o que foi pedido, para quem, as próximas ações e o histórico. */
export const OrderDetailComponent = ({ order, onAct, onClose }: OrderDetailComponentProps): JSX.Element => {
	return (
		<Drawer
			className={block}
			opened={order !== null}
			onClose={onClose}
			position="right"
			size="md"
			title={order ? `Pedido ${order.number}` : ''}
		>
			{order && <OrderDetailContentComponent order={order} onAct={onAct} />}
		</Drawer>
	)
}
