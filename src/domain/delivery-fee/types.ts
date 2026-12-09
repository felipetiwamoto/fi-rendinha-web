export type GeoPoint = {
	latitude: number
	longitude: number
}

/** Regra de preço da entrega, configurada pela loja em "Modalidades de atendimento". */
export type DeliveryPricing = {
	/** Valor cobrado em qualquer entrega, mesmo na esquina. */
	baseFeeCents: number
	/** Somado por quilômetro de distância. */
	perKmCents: number
	/** Acima disso a loja não entrega. */
	maxDistanceKm: number
}

export type DeliveryQuote = {
	/** Distância estimada pelas ruas, já com o fator de correção. */
	distanceKm: number
	feeCents: number
}
