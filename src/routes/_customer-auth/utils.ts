import { getSafeRedirect } from '../../components/auth/auth-routes.ts'
import type { CustomerAuthSearch } from './types.ts'

export const validateCustomerAuthSearch = (search: Record<string, unknown>): CustomerAuthSearch => {
	return { redirect: getSafeRedirect(search.redirect) }
}
