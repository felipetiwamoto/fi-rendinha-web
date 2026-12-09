import type { DeliveryAddress } from '../../api/orders/types.ts'

const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const timeFormatter = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' })
const longDateFormatter = new Intl.DateTimeFormat('pt-BR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	timeZone: 'UTC',
})
const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
	weekday: 'short',
	day: '2-digit',
	month: '2-digit',
	timeZone: 'UTC',
})

export const formatDateTime = (isoDate: string): string => {
	return dateTimeFormatter.format(new Date(isoDate))
}

export const formatTime = (isoDate: string): string => {
	return timeFormatter.format(new Date(isoDate))
}

/** "2026-12-10" → "quinta-feira, 10 de dezembro" (a data já está no fuso da loja). */
export const formatLongDate = (date: string): string => {
	return longDateFormatter.format(new Date(`${date}T12:00:00Z`))
}

/** "2026-12-10" → "qui., 10/12" */
export const formatShortDate = (date: string): string => {
	return shortDateFormatter.format(new Date(`${date}T12:00:00Z`))
}

/** 40 → "40 min", 120 → "2 h", 90 → "1 h 30 min" */
export const formatDurationMinutes = (minutes: number): string => {
	const hours = Math.floor(minutes / 60)
	const rest = minutes % 60
	if (hours === 0) return `${rest} min`
	if (rest === 0) return `${hours} h`
	return `${hours} h ${rest} min`
}

/** "Doceria da Ana!" → "doceria-da-ana" */
export const slugify = (value: string): string => {
	return value
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
}

/** Igual ao slugify, mas mantém o hífen do fim para a pessoa conseguir digitar "doceria-" e seguir. */
export const slugifyWhileTyping = (value: string): string => {
	const endsWithSeparator = /[^a-zA-Z0-9]$/.test(value)
	const slug = slugify(value)
	return endsWithSeparator && slug ? `${slug}-` : slug
}

/** "04010100" → "04010-100". Aceita o CEP incompleto enquanto a pessoa digita. */
export const formatPostalCode = (value: string): string => {
	const digits = value.replace(/\D/g, '').slice(0, 8)
	if (digits.length <= 2) return digits
	if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`
	return `${digits.slice(0, 2)}.${digits.slice(2, 5)}-${digits.slice(5)}`
}

/**
 * Máscara de telefone enquanto a pessoa digita: "(11) 98765-4321", ou "(11) 3456-7890" com 10 números.
 * Nunca termina num separador, para o backspace não travar.
 */
export const maskPhone = (value: string): string => {
	const digits = value.replace(/\D/g, '').slice(0, 11)
	const areaCode = digits.slice(0, 2)
	const local = digits.slice(2)

	if (digits.length === 0) return ''
	if (digits.length <= 2) return `(${areaCode}`
	if (local.length <= 4) return `(${areaCode}) ${local}`

	const splitAt = local.length === 9 ? 5 : 4
	return `(${areaCode}) ${local.slice(0, splitAt)}-${local.slice(splitAt)}`
}

export const formatDeliveryAddress = (address: DeliveryAddress): string => {
	const street = [address.street, address.number].filter(Boolean).join(', ')
	const city = [address.city, address.state].filter(Boolean).join(' - ')
	const postalCode = address.postalCode ? `CEP ${formatPostalCode(address.postalCode)}` : ''
	return [street, address.complement, address.district, city, postalCode].filter(Boolean).join(', ')
}

/** Link completo da página pública da loja, do jeito que vai no QR code. */
export const buildStoreUrl = (publicSlug: string): string => {
	return `${window.location.origin}/loja/cardapio/${publicSlug}`
}
