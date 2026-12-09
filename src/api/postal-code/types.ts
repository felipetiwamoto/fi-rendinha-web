/** O que a busca de CEP devolve. Campos vazios quando o CEP é de uma cidade inteira. */
export type PostalCodeAddress = {
	street: string
	district: string
	city: string
	state: string
}

/** Resposta da ViaCEP; quando o CEP não existe, vem só { erro: true }. */
export type ViaCepResponse = {
	logradouro?: string
	bairro?: string
	localidade?: string
	uf?: string
	erro?: boolean | string
}
