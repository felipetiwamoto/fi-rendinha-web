import { formatMoney } from '../money/index.ts'
import type { DeliveryPricing, DeliveryQuote, GeoPoint } from './types.ts'

const EARTH_RADIUS_KM = 6371

/**
 * A haversine dá a distância em linha reta; pelas ruas o caminho é maior. 1,3 é a média usada
 * em logística urbana. Trocar por distância real (Google Distance Matrix, OSRM) muda só quem calcula
 * distanceKm, não a regra de preço.
 */
export const ROAD_FACTOR = 1.3

/** Taxa arredondada para cima em múltiplos de R$ 0,50, para não aparecer R$ 9,37. */
const FEE_ROUNDING_CENTS = 50

const toRadians = (degrees: number): number => {
	return (degrees * Math.PI) / 180
}

/** Distância em linha reta entre dois pontos da superfície da Terra, em km. */
export const haversineKm = (from: GeoPoint, to: GeoPoint): number => {
	const deltaLatitude = toRadians(to.latitude - from.latitude)
	const deltaLongitude = toRadians(to.longitude - from.longitude)
	const a =
		Math.sin(deltaLatitude / 2) ** 2 +
		Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(deltaLongitude / 2) ** 2
	return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

/** Estimativa pelas ruas, com uma casa decimal. */
export const estimateRoadDistanceKm = (from: GeoPoint, to: GeoPoint): number => {
	return Math.round(haversineKm(from, to) * ROAD_FACTOR * 10) / 10
}

/** null quando o endereço está fora do raio de entrega. */
export const calculateDeliveryFee = (pricing: DeliveryPricing, distanceKm: number): DeliveryQuote | null => {
	if (distanceKm > pricing.maxDistanceKm) return null
	const rawCents = pricing.baseFeeCents + pricing.perKmCents * distanceKm
	const feeCents = Math.ceil(rawCents / FEE_ROUNDING_CENTS) * FEE_ROUNDING_CENTS
	return { distanceKm, feeCents }
}

/** "R$ 5,00 + R$ 1,50 por km, até 8 km" fica com quem formata; aqui só a taxa mínima. */
export const getMinimumDeliveryFee = (pricing: DeliveryPricing): number => {
	return pricing.baseFeeCents
}

/** "R$ 5,00 + R$ 1,50 por km, até 8 km" */
export const describeDeliveryPricing = (pricing: DeliveryPricing): string => {
	const maxKm = pricing.maxDistanceKm.toLocaleString('pt-BR')
	if (pricing.perKmCents === 0) return `${formatMoney(pricing.baseFeeCents)}, até ${maxKm} km`
	return `${formatMoney(pricing.baseFeeCents)} + ${formatMoney(pricing.perKmCents)} por km, até ${maxKm} km`
}
