import type { StatusTone } from '../../../domain/status-machine/types.ts'

export type StatusBadgeComponentProps = {
	label: string
	/** "neutral" é o selo sem situação, ex.: a modalidade do pedido. */
	tone: StatusTone | 'neutral'
}
