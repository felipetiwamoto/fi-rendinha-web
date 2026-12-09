import type { CustomerProfile } from '../../../api/customer-profile/types.ts'

export type CustomerDataPageProps = Record<string, never>

export type CustomerDataFormComponentProps = {
	initial: CustomerProfile
	/** Vem da SN Auth: é o login e não é editável aqui. */
	email: string
}
