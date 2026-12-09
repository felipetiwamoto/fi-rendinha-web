import type { CustomerToStoreMessageData, StoreToCustomerMessageData } from './types.ts'

const BRAZIL_COUNTRY_CODE = '55'

/** Telefones brasileiros com DDD têm 10 ou 11 dígitos; sem o 55 na frente, ele é acrescentado. */
const normalizePhone = (phone: string): string => {
	const digits = phone.replace(/\D/g, '')
	if (digits.length === 10 || digits.length === 11) return `${BRAZIL_COUNTRY_CODE}${digits}`
	return digits
}

/** Link oficial de abertura de conversa: https://wa.me/<número>?text=<mensagem codificada>. */
export const buildWhatsappUrl = (phone: string, message: string): string => {
	return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`
}

export const buildCustomerToStoreMessage = ({ customerName, orderNumber }: CustomerToStoreMessageData): string => {
	return `Olá, Sou ${customerName}, meu pedido é o numero ${orderNumber} no sistema Rendinha.`
}

/** No template original as duas variáveis se chamam {nome}: a primeira é o cliente, a segunda a loja. */
export const buildStoreToCustomerMessage = ({ customerName, storeName }: StoreToCustomerMessageData): string => {
	return `Olá ${customerName}, somos da loja ${storeName} do sistema Rendinha.`
}

/** (11) 98765-4321 a partir de qualquer formato. */
export const formatPhone = (phone: string): string => {
	const digits = phone.replace(/\D/g, '')
	if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
	if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
	return phone
}
