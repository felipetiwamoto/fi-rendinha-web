import type { GeoPoint } from '../../../../../domain/delivery-fee/types.ts'

export type StoreMapCardComponentProps = {
	/** Ponto salvo; null quando o endereço ainda não foi achado no mapa. */
	location: GeoPoint | null
	hasAddress: boolean
	/** Mostra os campos de latitude e longitude no formulário. */
	onAdjust: () => void
}
