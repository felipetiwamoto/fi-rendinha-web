import { ApiError } from '../http/index.ts'
import type { PostalCodeAddress, ViaCepResponse } from './types.ts'

/**
 * Busca de CEP de verdade (não é mock): a ViaCEP é gratuita, sem chave e aceita chamadas do navegador.
 * Quando a fi-rendinha-api existir, dá para passar por ela e guardar em cache.
 */
const VIA_CEP_URL = 'https://viacep.com.br/ws'

/** null quando o CEP não existe. Erro quando o serviço não responde. */
export const lookupPostalCode = async (postalCode: string): Promise<PostalCodeAddress | null> => {
	const digits = postalCode.replace(/\D/g, '')
	if (digits.length !== 8) return null

	const response = await fetch(`${VIA_CEP_URL}/${digits}/json/`).catch(() => null)
	if (!response?.ok) throw new ApiError(response?.status ?? 0, 'POSTAL_CODE_UNAVAILABLE', 'Busca de CEP fora do ar.')

	const data = (await response.json()) as ViaCepResponse
	if (data.erro) return null

	return {
		street: data.logradouro ?? '',
		district: data.bairro ?? '',
		city: data.localidade ?? '',
		state: data.uf ?? '',
	}
}
