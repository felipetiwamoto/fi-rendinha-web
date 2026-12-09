import { Button, Table } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { StatusBadgeComponent } from '../../../../../components/ui/status-badge/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { Viewer } from '../../../../../domain/order-status/enums.ts'
import {
	FULFILLMENT_LABELS,
	getOrderStatusPresentation,
	isOrderOpen,
} from '../../../../../domain/order-status/index.ts'
import { formatItemsSummary, formatRelativeDay } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { OrderTableComponentProps } from './types.ts'

const block = 'order_table_component'

/** Os pedidos em linhas: número, cliente, o que foi pedido, quanto e a situação. Abrir leva ao pedido inteiro. */
export const OrderTableComponent = ({ orders }: OrderTableComponentProps): JSX.Element => {
	return (
		<Table.ScrollContainer className={block} minWidth={820}>
			<Table highlightOnHover>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Pedido</Table.Th>
						<Table.Th>Cliente</Table.Th>
						<Table.Th>Itens</Table.Th>
						<Table.Th>Recebimento</Table.Th>
						<Table.Th className={`${block}__head--number`}>Total</Table.Th>
						<Table.Th>Situação</Table.Th>
						<Table.Th>
							<span className="visually-hidden">Abrir</span>
						</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{orders.map((order) => {
						const status = getOrderStatusPresentation(order.status, order.fulfillment, Viewer.STORE)
						const isOpen = isOrderOpen(order.status)

						return (
							<Table.Tr key={order.id} className={isOpen ? undefined : `${block}__item--closed`}>
								<Table.Td>
									<span className={`${block}__number`}>#{order.number}</span>
									<span className={`${block}__date`}>{formatRelativeDay(order.createdAt)}</span>
								</Table.Td>
								<Table.Td className={`${block}__customer`}>{order.customer.name}</Table.Td>
								<Table.Td className={`${block}__items`}>{formatItemsSummary(order.items)}</Table.Td>
								<Table.Td className={`${block}__text`}>
									{FULFILLMENT_LABELS[order.fulfillment]}
								</Table.Td>
								<Table.Td className={`${block}__total`}>{formatMoney(order.totalCents)}</Table.Td>
								<Table.Td>
									<StatusBadgeComponent label={status.label} tone={status.tone} />
								</Table.Td>
								<Table.Td className={`${block}__actions`}>
									<Button
										renderRoot={(props) => (
											<Link
												{...props}
												to="/painel/pedidos/$orderId"
												params={{ orderId: order.id }}
											/>
										)}
										size="sm"
										variant={isOpen ? 'filled' : 'default'}
										aria-label={`Abrir pedido ${order.number}`}
									>
										Abrir
									</Button>
								</Table.Td>
							</Table.Tr>
						)
					})}
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	)
}
