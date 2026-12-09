import type { CustomerProfile } from '../../../../../api/customer-profile/types.ts'
import type { PublicStore } from '../../../../../api/stores/types.ts'

export type CheckoutPageProps = Record<string, never>

export type CheckoutFormComponentProps = {
	slug: string
	store: PublicStore
	profile: CustomerProfile
}
