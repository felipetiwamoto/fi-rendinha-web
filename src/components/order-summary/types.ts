import type { Order } from '../../api/orders/types.ts'

export type OrderSummaryComponentProps = {
	order: Order
	/** Modalidade e endereço no fim do resumo. O painel mostra isso num cartão à parte. */
	showFulfillment?: boolean
}
