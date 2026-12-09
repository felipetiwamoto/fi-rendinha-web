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
