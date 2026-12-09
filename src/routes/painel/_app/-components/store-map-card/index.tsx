import { Button } from '@mantine/core'
import type { JSX } from 'react'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import type { GeoPoint } from '../../../../../domain/delivery-fee/types.ts'
import './styles.css'
import type { StoreMapCardComponentProps } from './types.ts'

const block = 'store_map_card_component'

/** Meia largura da área mostrada, em graus: dá umas quatro quadras em volta da loja. */
const MAP_SPAN_DEGREES = 0.004

/** Mapa do OpenStreetMap embutido, sem biblioteca: só o iframe oficial de exportação com o marcador. */
const buildEmbedUrl = ({ latitude, longitude }: GeoPoint): string => {
	const box = [
		longitude - MAP_SPAN_DEGREES,
		latitude - MAP_SPAN_DEGREES / 2,
		longitude + MAP_SPAN_DEGREES,
		latitude + MAP_SPAN_DEGREES / 2,
	].join(',')

	return `https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${latitude},${longitude}`
}

const buildMapsUrl = ({ latitude, longitude }: GeoPoint): string => {
	return `https://www.google.com/maps?q=${latitude},${longitude}`
}

/** O ponto que a entrega usa para medir distância, para a loja conferir se caiu no lugar certo. */
export const StoreMapCardComponent = ({ location, hasAddress, onAdjust }: StoreMapCardComponentProps): JSX.Element => {
	const getHint = (): string => {
		if (!hasAddress) return 'Preencha o endereço ao lado: o ponto é achado sozinho quando você salvar.'
		if (!location) return 'Não achamos este endereço no mapa. Confira o endereço ou informe o ponto à mão.'
		return 'Achado pelo endereço. É daqui que a distância da entrega é medida.'
	}

	return (
		<CardComponent padding="none" className={block}>
			<div className={`${block}__header`}>
				<CardComponent.Header size="sm" title="Ponto da loja no mapa" description={getHint()} />
			</div>
			{location ? (
				<iframe
					className={`${block}__map`}
					title="Mapa com o ponto da loja"
					src={buildEmbedUrl(location)}
					loading="lazy"
					referrerPolicy="no-referrer"
				/>
			) : (
				<div className={`${block}__map ${block}__map--empty`} aria-hidden="true" />
			)}
			{hasAddress && (
				<div className={`${block}__actions`}>
					{location && (
						<Button
							variant="default"
							component="a"
							href={buildMapsUrl(location)}
							target="_blank"
							rel="noopener noreferrer"
							fullWidth
						>
							Abrir no Google Maps
						</Button>
					)}
					<Button variant="subtle" onClick={onAdjust} fullWidth>
						Ajustar à mão
					</Button>
				</div>
			)}
		</CardComponent>
	)
}
