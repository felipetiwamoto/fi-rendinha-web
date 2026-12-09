import type { FulfillmentSettings } from '../../../../api/stores/types.ts'

export type FulfillmentPageProps = Record<string, never>

export type FulfillmentFormComponentProps = {
	initial: FulfillmentSettings
}

export type FulfillmentOption = {
	key: 'dineIn' | 'pickup' | 'delivery'
	label: string
	description: string
}
