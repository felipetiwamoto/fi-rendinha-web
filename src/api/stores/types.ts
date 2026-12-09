import type { Category, Product, Tag } from '../catalog/types.ts'
import type { Fulfillment } from '../../domain/order-status/enums.ts'
import type { OpeningMode } from '../../domain/opening-hours/enums.ts'
import type { WeeklySchedule } from '../../domain/opening-hours/types.ts'
import type { DeliveryPricing, GeoPoint } from '../../domain/delivery-fee/types.ts'
import type { DeliveryAddress } from '../orders/types.ts'

/** Título e texto do topo de uma página pública (cardápio ou serviços). */
export type StorePageCopy = {
	title: string
	description: string
}

export type StoreProfile = {
	id: string
	/** Parte editável do link, tirada do nome. */
	slug: string
	/** Código fixo no fim do link: duas lojas com o mesmo nome continuam com links diferentes. */
	code: string
	/** O que vai na URL e no QR code: slug + "-" + code. */
	publicSlug: string
	name: string
	/** WhatsApp da loja, só dígitos com DDD. */
	phone: string
	address: DeliveryAddress | null
	/** Fuso IANA usado para decidir se a loja está aberta. */
	timezone: string
	/** Ponto da loja no mapa: origem do cálculo de distância da entrega. */
	location: GeoPoint | null
	menuPage: StorePageCopy
	servicesPage: StorePageCopy
}

export type StoreProfileInput = {
	slug: string
	name: string
	phone: string
	address: DeliveryAddress | null
	timezone: string
	/** Ponto da loja no mapa: origem do cálculo de distância da entrega. */
	location: GeoPoint | null
}

export type OpeningHours = {
	mode: OpeningMode
	schedule: WeeklySchedule
}

export type FulfillmentSettings = {
	dineIn: boolean
	pickup: boolean
	delivery: boolean
	deliveryPricing: DeliveryPricing
}

export type ServiceSettings = {
	/** Liga o módulo de serviços para esta loja. */
	enabled: boolean
	schedule: WeeklySchedule
	/** Quantos atendimentos acontecem ao mesmo tempo. */
	capacity: number
	/** De quanto em quanto tempo um horário é oferecido. */
	slotMinutes: number
}

export type PublicCategorySection = {
	category: Category
	products: Product[]
}

/** Tudo o que a página pública precisa, já filtrado pelo cardápio ativo e pelos produtos ativos. */
export type PublicStore = {
	profile: StoreProfile
	isOpen: boolean
	openingHours: OpeningHours
	fulfillments: Fulfillment[]
	deliveryPricing: DeliveryPricing
	activeMenuName: string | null
	sections: PublicCategorySection[]
	/** Produtos do cardápio sem nenhuma categoria. */
	uncategorized: Product[]
	tags: Tag[]
	servicesEnabled: boolean
}

/** Uma sugestão da busca de lojas: o suficiente para reconhecer a loja e abrir a página dela. */
export type StoreSearchResult = {
	name: string
	publicSlug: string
	district: string | null
	city: string | null
}
