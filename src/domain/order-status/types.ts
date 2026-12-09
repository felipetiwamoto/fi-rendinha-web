import type { StatusTone } from '../status-machine/types.ts'
import type { Fulfillment } from './enums.ts'

/** Um texto para todas as modalidades, ou um texto por modalidade. */
export type FulfillmentText = string | Record<Fulfillment, string>

export type OrderStatusText = {
	label: FulfillmentText
	tone: StatusTone
}

export type OrderActionPresentation = {
	label: string
	/** Ações que encerram o pedido sem concluir pedem confirmação. */
	destructive: boolean
}

export type OrderActionText = {
	label: FulfillmentText
	destructive: boolean
}

/** Onde o pedido está no caminho até concluir, para a barra de etapas do cliente. */
export type OrderProgress = {
	steps: string[]
	/** Índice da etapa atual. */
	current: number
	/** Recusado ou cancelado: a barra para onde estava e fica vermelha. */
	stopped: boolean
}
