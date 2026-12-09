import type { DeliveryPricing } from '../../../../../domain/delivery-fee/types.ts'

export type DeliveryPricingFieldsComponentProps = {
	value: DeliveryPricing
	onChange: (pricing: DeliveryPricing) => void
}
