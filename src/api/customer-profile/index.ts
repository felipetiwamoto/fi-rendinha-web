import { customerRequest } from '../auth/index.ts'
import type { CustomerProfile } from './types.ts'

export const customerProfileApi = {
	/** Sem perfil salvo ainda, a API começa com o nome que a pessoa usou no cadastro da SN Auth. */
	get: (): Promise<CustomerProfile> => customerRequest('/me/profile'),
	update: (input: CustomerProfile): Promise<CustomerProfile> =>
		customerRequest('/me/profile', { method: 'PUT', body: input }),
}
