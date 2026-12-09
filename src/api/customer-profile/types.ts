import type { DeliveryAddress } from '../orders/types.ts'

/**
 * A SN Auth guarda só nome, e-mail e senha. Telefone e endereço moram no Rendinha.
 * O nome também fica aqui: é o que vai para os pedidos, e a SN Auth não tem rota para alterá-lo.
 */
export type CustomerProfile = {
	name: string
	phone: string
	address: DeliveryAddress | null
}
