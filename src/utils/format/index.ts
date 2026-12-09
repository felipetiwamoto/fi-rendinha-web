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

/** Link da página de serviços: mesmo endereço do cardápio, outra seção. */
export const buildStoreServicesUrl = (publicSlug: string): string => {
	return `${window.location.origin}/loja/servicos/${publicSlug}`
}

/** O link sem "https://", do jeito que aparece na tela. */
export const formatStoreUrlForDisplay = (url: string): string => {
	return url.replace(/^https?:\/\//, '')
}

const isSameDay = (dateA: Date, dateB: Date): boolean => {
	return dateA.toDateString() === dateB.toDateString()
}

const dayMonthFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

/** Hoje → "14:21"; outro dia → "8 de dez., 14:21". */
export const formatHistoryTime = (isoDate: string): string => {
	const date = new Date(isoDate)
	if (isSameDay(date, new Date())) return formatTime(isoDate)

	return `${dayMonthFormatter.format(date)}, ${formatTime(isoDate)}`
}

/** "Hoje, 14:32", "Ontem, 09:10" ou "2 de dez.". */
export const formatRelativeDay = (isoDate: string): string => {
	const date = new Date(isoDate)
	const yesterday = new Date()
	yesterday.setDate(yesterday.getDate() - 1)

	if (isSameDay(date, new Date())) return `Hoje, ${formatTime(isoDate)}`
	if (isSameDay(date, yesterday)) return `Ontem, ${formatTime(isoDate)}`

	return dayMonthFormatter.format(date)
}

/** "há 2 min", "há 3 h" ou "8 de dez.". */
export const formatTimeAgo = (isoDate: string): string => {
	const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60_000)

	if (minutes < 1) return 'agora'
	if (minutes < 60) return `há ${minutes} min`
	if (minutes < 24 * 60) return `há ${Math.floor(minutes / 60)} h`

	return dayMonthFormatter.format(new Date(isoDate))
}

const todayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

/** "Terça, 8 de dezembro" */
export const formatToday = (date: Date = new Date()): string => {
	const text = todayFormatter.format(date).replace('-feira', '')
	return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "Bom dia", "Boa tarde" ou "Boa noite", pela hora do aparelho. */
export const getGreeting = (date: Date = new Date()): string => {
	const hour = date.getHours()
	if (hour < 12) return 'Bom dia'
	if (hour < 18) return 'Boa tarde'

	return 'Boa noite'
}

/** "2× Pão de queijo, 1× Café com leite" */
export const formatItemsSummary = (items: Array<{ name: string; quantity: number }>): string => {
	return items.map((item) => `${item.quantity}× ${item.name}`).join(', ')
}

/** "1 item", "4 itens" */
export const formatItemCount = (count: number): string => {
	return count === 1 ? '1 item' : `${count} itens`
}

/** "Padaria do Bairro" → "PB": as duas primeiras palavras que não são "de", "da", "do"... */
export const getInitials = (name: string): string => {
	const words = name
		.trim()
		.split(/\s+/)
		.filter((word) => word.length > 2)
	const initials = words.slice(0, 2).map((word) => word.charAt(0))

	return (initials.join('') || name.slice(0, 2)).toUpperCase()
}
