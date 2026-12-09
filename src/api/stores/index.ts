import type { DeliveryQuote } from '../../domain/delivery-fee/types.ts'
import { Fulfillment } from '../../domain/order-status/enums.ts'
import { storeRequest } from '../auth/index.ts'
import type { Product } from '../catalog/types.ts'
import { publicRequest } from '../http/index.ts'
import type { DeliveryAddress } from '../orders/types.ts'
import type {
	FulfillmentSettings,
	OpeningHours,
	PublicStore,
	ServiceSettings,
	StoreProfile,
	StorePageCopy,
	StoreProfileInput,
	StoreSearchResult,
} from './types.ts'

export const isServicesFeatureEnabled = import.meta.env.VITE_FEATURE_SERVICES !== 'false'

export const getEnabledFulfillments = (settings: FulfillmentSettings): Fulfillment[] => {
	const enabled: Fulfillment[] = []
	if (settings.dineIn) enabled.push(Fulfillment.DINE_IN)
	if (settings.pickup) enabled.push(Fulfillment.PICKUP)
	if (settings.delivery) enabled.push(Fulfillment.DELIVERY)
	return enabled
}

export const publicStoresApi = {
	get: (slug: string): Promise<PublicStore> => publicRequest(`/stores/${slug}`),
	/** Só uma prévia: o checkout recalcula a taxa no servidor e vale a recalculada. */
	quoteDelivery: (slug: string, address: DeliveryAddress): Promise<DeliveryQuote> =>
		publicRequest(`/stores/${slug}/delivery-quote`, { method: 'POST', body: address }),
	/** Lojas pelo nome, para o autocompletar. Precisa de pelo menos 2 letras. */
	search: (query: string): Promise<StoreSearchResult[]> =>
		publicRequest(`/stores/search?q=${encodeURIComponent(query)}`),
}

/** Painel da loja logada. A loja vem do token: nunca de um id enviado pelo navegador. */
export const myStoreApi = {
	getProfile: (): Promise<StoreProfile> => storeRequest('/my-store/profile'),
	updateProfile: (input: StoreProfileInput): Promise<StoreProfile> =>
		storeRequest('/my-store/profile', { method: 'PUT', body: input }),
	updateMenuPage: (input: StorePageCopy): Promise<StoreProfile> =>
		storeRequest('/my-store/menu-page', { method: 'PUT', body: input }),
	updateServicesPage: (input: StorePageCopy): Promise<StoreProfile> =>
		storeRequest('/my-store/services-page', { method: 'PUT', body: input }),
	getOpeningHours: (): Promise<OpeningHours> => storeRequest('/my-store/opening-hours'),
	updateOpeningHours: (input: OpeningHours): Promise<OpeningHours> =>
		storeRequest('/my-store/opening-hours', { method: 'PUT', body: input }),
	getFulfillmentSettings: (): Promise<FulfillmentSettings> => storeRequest('/my-store/fulfillment-settings'),
	updateFulfillmentSettings: (input: FulfillmentSettings): Promise<FulfillmentSettings> =>
		storeRequest('/my-store/fulfillment-settings', { method: 'PUT', body: input }),
	getServiceSettings: (): Promise<ServiceSettings> => storeRequest('/my-store/service-settings'),
	updateServiceSettings: (input: ServiceSettings): Promise<ServiceSettings> =>
		storeRequest('/my-store/service-settings', { method: 'PUT', body: input }),
}

/** Todos os produtos vendáveis da página pública, sem repetir os que estão em mais de uma categoria. */
export const getPublicStoreProducts = (store: PublicStore): Product[] => {
	const all = [...store.sections.flatMap((section) => section.products), ...store.uncategorized]
	return all.filter((product, index) => all.findIndex((item) => item.id === product.id) === index)
}
