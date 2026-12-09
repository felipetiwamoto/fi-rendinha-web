import { getMinimumDeliveryFee } from '../delivery-fee/index.ts'
import type { DeliveryPricing } from '../delivery-fee/types.ts'
import { formatMoney } from '../money/index.ts'
import { getAvailableActions } from '../status-machine/index.ts'
import type { StatusPresentation, StatusTransitions } from '../status-machine/types.ts'
import { Fulfillment, OrderAction, OrderStatus, Viewer } from './enums.ts'
import type {
	FulfillmentText,
	OrderActionPresentation,
	OrderActionText,
	OrderProgress,
	OrderStatusText,
} from './types.ts'

/**
 * Único lugar que define o fluxo do pedido. Telas, mock e (futuramente) a API leem daqui;
 * nenhuma tela decide sozinha o que pode acontecer com um pedido.
 */
export const ORDER_TRANSITIONS: StatusTransitions<OrderAction, OrderStatus, Viewer> = {
	[OrderAction.ACCEPT]: { from: [OrderStatus.AWAITING_APPROVAL], to: OrderStatus.IN_PROGRESS, actor: Viewer.STORE },
	[OrderAction.REFUSE]: { from: [OrderStatus.AWAITING_APPROVAL], to: OrderStatus.REFUSED, actor: Viewer.STORE },
	[OrderAction.MARK_PREPARED]: { from: [OrderStatus.IN_PROGRESS], to: OrderStatus.PREPARED, actor: Viewer.STORE },
	[OrderAction.CANCEL_BY_STORE]: {
		from: [OrderStatus.IN_PROGRESS],
		to: OrderStatus.CANCELED_BY_STORE,
		actor: Viewer.STORE,
	},
	[OrderAction.MARK_DELIVERED]: { from: [OrderStatus.PREPARED], to: OrderStatus.DELIVERED, actor: Viewer.STORE },
	[OrderAction.FINISH]: { from: [OrderStatus.DELIVERED], to: OrderStatus.FINISHED, actor: Viewer.STORE },
	[OrderAction.CANCEL_BY_CUSTOMER]: {
		from: [OrderStatus.AWAITING_APPROVAL],
		to: OrderStatus.CANCELED_BY_CUSTOMER,
		actor: Viewer.CUSTOMER,
	},
}

export const FULFILLMENT_LABELS: Record<Fulfillment, string> = {
	[Fulfillment.DINE_IN]: 'Consumo no local',
	[Fulfillment.PICKUP]: 'Retirada',
	[Fulfillment.DELIVERY]: 'Entrega',
}

/** Linha curta embaixo de cada modalidade em "Como receber", ex.: "A partir de R$ 5,00, até 8 km". */
export const describeFulfillment = (fulfillment: Fulfillment, deliveryPricing: DeliveryPricing): string => {
	if (fulfillment === Fulfillment.DINE_IN) return 'Na mesa ou no balcão'
	if (fulfillment === Fulfillment.PICKUP) return 'Você busca no balcão'
	const minimumFee = formatMoney(getMinimumDeliveryFee(deliveryPricing))
	const maxKm = deliveryPricing.maxDistanceKm.toLocaleString('pt-BR')
	return `A partir de ${minimumFee}, até ${maxKm} km`
}

/** O texto diz o que a pessoa precisa fazer agora, por isso muda com quem vê e com a modalidade. */
const STATUS_TEXTS: Record<Viewer, Record<OrderStatus, OrderStatusText>> = {
	[Viewer.CUSTOMER]: {
		[OrderStatus.AWAITING_APPROVAL]: { label: 'Esperando a loja aceitar seu pedido', tone: 'waiting' },
		[OrderStatus.IN_PROGRESS]: { label: 'A loja aceitou e está preparando seu pedido', tone: 'active' },
		[OrderStatus.REFUSED]: { label: 'A loja não pôde aceitar seu pedido', tone: 'stopped' },
		[OrderStatus.CANCELED_BY_CUSTOMER]: { label: 'Você cancelou este pedido', tone: 'stopped' },
		[OrderStatus.CANCELED_BY_STORE]: { label: 'A loja cancelou seu pedido', tone: 'stopped' },
		[OrderStatus.PREPARED]: {
			label: {
				[Fulfillment.PICKUP]: 'Já pode vir retirar seu pedido!',
				[Fulfillment.DELIVERY]: 'Seu pedido está em rota de entrega!',
				[Fulfillment.DINE_IN]: 'Seu pedido já está pronto!',
			},
			tone: 'ready',
		},
		[OrderStatus.DELIVERED]: {
			label: {
				[Fulfillment.PICKUP]: 'Pedido retirado',
				[Fulfillment.DELIVERY]: 'Pedido entregue',
				[Fulfillment.DINE_IN]: 'Pedido servido',
			},
			tone: 'done',
		},
		[OrderStatus.FINISHED]: { label: 'Pedido concluído. Obrigado!', tone: 'done' },
	},
	[Viewer.STORE]: {
		[OrderStatus.AWAITING_APPROVAL]: { label: 'Novo pedido: aceite ou recuse', tone: 'waiting' },
		[OrderStatus.IN_PROGRESS]: { label: 'Em preparo', tone: 'active' },
		[OrderStatus.REFUSED]: { label: 'Recusado', tone: 'stopped' },
		[OrderStatus.CANCELED_BY_CUSTOMER]: { label: 'Cancelado pelo cliente', tone: 'stopped' },
		[OrderStatus.CANCELED_BY_STORE]: { label: 'Cancelado pela loja', tone: 'stopped' },
		[OrderStatus.PREPARED]: {
			label: {
				[Fulfillment.PICKUP]: 'Aguardando cliente retirar',
				[Fulfillment.DELIVERY]: 'Aguardando entrega',
				[Fulfillment.DINE_IN]: 'Aguardando cliente consumir',
			},
			tone: 'ready',
		},
		[OrderStatus.DELIVERED]: {
			label: {
				[Fulfillment.PICKUP]: 'Retirado: finalize ao acertar o pagamento',
				[Fulfillment.DELIVERY]: 'Entregue: finalize ao acertar o pagamento',
				[Fulfillment.DINE_IN]: 'Consumido: finalize ao acertar o pagamento',
			},
			tone: 'active',
		},
		[OrderStatus.FINISHED]: { label: 'Finalizado', tone: 'done' },
	},
}

const ACTION_TEXTS: Record<OrderAction, OrderActionText> = {
	[OrderAction.ACCEPT]: { label: 'Aceitar', destructive: false },
	[OrderAction.REFUSE]: { label: 'Recusar', destructive: true },
	[OrderAction.MARK_PREPARED]: { label: 'Marcar como preparado', destructive: false },
	[OrderAction.CANCEL_BY_STORE]: { label: 'Cancelar pedido', destructive: true },
	[OrderAction.MARK_DELIVERED]: {
		label: {
			[Fulfillment.PICKUP]: 'Cliente retirou',
			[Fulfillment.DELIVERY]: 'Pedido entregue',
			[Fulfillment.DINE_IN]: 'Cliente consumiu',
		},
		destructive: false,
	},
	[OrderAction.FINISH]: { label: 'Finalizar', destructive: false },
	[OrderAction.CANCEL_BY_CUSTOMER]: { label: 'Cancelar pedido', destructive: true },
}

const resolveText = (text: FulfillmentText, fulfillment: Fulfillment): string => {
	return typeof text === 'string' ? text : text[fulfillment]
}

export const getOrderStatusPresentation = (
	status: OrderStatus,
	fulfillment: Fulfillment,
	viewer: Viewer,
): StatusPresentation => {
	const { label, tone } = STATUS_TEXTS[viewer][status]
	return { label: resolveText(label, fulfillment), tone }
}

export const getOrderActionPresentation = (action: OrderAction, fulfillment: Fulfillment): OrderActionPresentation => {
	const { label, destructive } = ACTION_TEXTS[action]
	return { label: resolveText(label, fulfillment), destructive }
}

export const getOrderActions = (status: OrderStatus, viewer: Viewer): OrderAction[] => {
	return getAvailableActions(ORDER_TRANSITIONS, status, viewer)
}

/** Pedidos que ainda pedem alguma ação da loja; o resto é histórico. */
export const isOrderOpen = (status: OrderStatus): boolean => {
	return getOrderActions(status, Viewer.STORE).length > 0
}

const DELIVERED_STEP_LABELS: Record<Fulfillment, string> = {
	[Fulfillment.PICKUP]: 'Retirado',
	[Fulfillment.DELIVERY]: 'Entregue',
	[Fulfillment.DINE_IN]: 'Servido',
}

const PROGRESS_INDEX: Record<OrderStatus, number> = {
	[OrderStatus.AWAITING_APPROVAL]: 0,
	[OrderStatus.REFUSED]: 0,
	[OrderStatus.CANCELED_BY_CUSTOMER]: 0,
	[OrderStatus.IN_PROGRESS]: 1,
	[OrderStatus.CANCELED_BY_STORE]: 1,
	[OrderStatus.PREPARED]: 2,
	[OrderStatus.DELIVERED]: 3,
	[OrderStatus.FINISHED]: 4,
}

const STOPPED_STATUSES: OrderStatus[] = [
	OrderStatus.REFUSED,
	OrderStatus.CANCELED_BY_CUSTOMER,
	OrderStatus.CANCELED_BY_STORE,
]

/** Enviado, aceito, pronto, entregue e concluído: as etapas que o cliente acompanha. */
export const getOrderProgress = (status: OrderStatus, fulfillment: Fulfillment): OrderProgress => {
	return {
		steps: ['Enviado', 'Aceito', 'Pronto', DELIVERED_STEP_LABELS[fulfillment], 'Concluído'],
		current: PROGRESS_INDEX[status],
		stopped: STOPPED_STATUSES.includes(status),
	}
}
