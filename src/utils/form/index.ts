import { z } from 'zod'
import type { DeliveryAddress } from '../../api/orders/types.ts'

type FieldMeta = {
	isTouched: boolean
	errors: unknown[]
}

/** Primeira mensagem de erro do campo, só depois que o usuário mexeu nele (ou tentou enviar). */
export const fieldError = (meta: FieldMeta): string | undefined => {
	if (!meta.isTouched) return undefined

	const [firstError] = meta.errors
	if (typeof firstError !== 'object' || firstError === null) return undefined
	if (!('message' in firstError) || typeof firstError.message !== 'string') return undefined
	return firstError.message
}

export const emailSchema = z.email('Informe um e-mail válido.')

/** Mesmas regras da SN Auth: 8 caracteres a 72 bytes (limite do bcrypt). */
export const passwordSchema = z
	.string()
	.min(8, 'A senha deve ter pelo menos 8 caracteres.')
	.refine((value) => new TextEncoder().encode(value).length <= 72, 'A senha está longa demais.')

/** Mesmas regras do nome na SN Auth. */
export const personNameSchema = z.string().trim().min(2, 'Informe seu nome.').max(50, 'Use até 50 caracteres.')

/** Celular ou fixo com DDD: 10 ou 11 dígitos, aceitando qualquer máscara. */
export const phoneSchema = z
	.string()
	.refine((value) => [10, 11].includes(value.replace(/\D/g, '').length), 'Informe o telefone com DDD.')

/** Preço em centavos (null = campo vazio). Zero vale: item de cortesia ou "a combinar". */
export const priceSchema = z
	.number({ error: 'Informe o preço.' })
	.int('Informe um preço válido.')
	.min(0, 'O preço não pode ser negativo.')
	.max(10_000_000, 'Valor alto demais.')

/** Mesmo schema nos modais de criar e editar serviço. */
export const serviceSchema = z.object({
	name: z.string().trim().min(2, 'Informe o nome do serviço.').max(80, 'Use até 80 caracteres.'),
	description: z.string().trim().max(500, 'Use até 500 caracteres.'),
	price: priceSchema,
	durationMinutes: z
		.number({ error: 'Informe a duração.' })
		.int('Use minutos inteiros.')
		.min(5, 'A duração mínima é 5 minutos.')
		.max(720, 'A duração máxima é 12 horas.'),
	active: z.boolean(),
})

export const deliveryAddressSchema = z.object({
	postalCode: z.string().regex(/^\d{8}$/, 'Informe o CEP com 8 números.'),
	street: z.string().trim().min(2, 'Informe a rua.').max(120, 'Use até 120 caracteres.'),
	number: z.string().trim().min(1, 'Informe o número ou "s/n".').max(10, 'Use até 10 caracteres.'),
	complement: z.string().trim().max(60, 'Use até 60 caracteres.'),
	district: z.string().trim().min(2, 'Informe o bairro.').max(60, 'Use até 60 caracteres.'),
	city: z.string().trim().min(2, 'Informe a cidade.').max(60, 'Use até 60 caracteres.'),
	state: z.string().regex(/^[A-Z]{2}$/, 'Use a sigla, ex.: SP.'),
})

/** Primeiro erro de cada campo de um safeParse, no formato que os inputs do Mantine esperam. */
export const collectFieldErrors = <TKey extends string>(
	error: z.ZodError | undefined,
): Partial<Record<TKey, string>> => {
	const errors: Partial<Record<TKey, string>> = {}
	for (const issue of error?.issues ?? []) {
		const key = issue.path.join('.') as TKey
		if (!errors[key]) errors[key] = issue.message
	}
	return errors
}

export const EMPTY_DELIVERY_ADDRESS: DeliveryAddress = {
	postalCode: '',
	street: '',
	number: '',
	complement: '',
	district: '',
	city: '',
	state: '',
}

/** Largura da seção do Mantine para caber o texto de um addon ("R$", "km"), com respiro dos dois lados. */
export const getAddonWidth = (text: string): string => {
	return `calc(${text.length}ch + 26px)`
}
