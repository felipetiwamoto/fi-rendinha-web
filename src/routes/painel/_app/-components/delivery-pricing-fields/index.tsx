import { NumberInput } from '@mantine/core'
import type { JSX } from 'react'
import { calculateDeliveryFee } from '../../../../../domain/delivery-fee/index.ts'
import { InputAddonComponent } from '../../../../../components/ui/input-addon/index.tsx'
import { NoticeComponent } from '../../../../../components/ui/notice/index.tsx'
import { MoneyInputComponent } from '../../../../../components/ui/money-input/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import './styles.css'
import type { DeliveryPricingFieldsComponentProps } from './types.ts'

const block = 'delivery_pricing_fields_component'

/** Distâncias de exemplo para a loja ver quanto vai cobrar antes de salvar. */
const EXAMPLE_DISTANCES_KM = [1, 3, 5]

const toNumber = (value: string | number): number => {
	// o Mantine devolve texto em "2," ou "2,0"; parseFloat lê o número do mesmo jeito
	return typeof value === 'number' ? value : Number.parseFloat(value) || 0
}

/** Regra da taxa de entrega: valor fixo + valor por km, até uma distância máxima. */
export const DeliveryPricingFieldsComponent = ({
	value,
	onChange,
}: DeliveryPricingFieldsComponentProps): JSX.Element => {
	const examples = EXAMPLE_DISTANCES_KM.filter((distance) => distance <= value.maxDistanceKm).map((distance) => {
		const quote = calculateDeliveryFee(value, distance)
		return `${distance} km: ${formatMoney(quote?.feeCents ?? 0)}`
	})

	return (
		<div className={block}>
			<div className={`${block}__fields`}>
				<MoneyInputComponent
					label="Valor fixo"
					description="Cobrado em toda entrega."
					value={value.baseFeeCents}
					onChange={(cents) => onChange({ ...value, baseFeeCents: cents ?? 0 })}
				/>
				<MoneyInputComponent
					label="Por km"
					description="Somado a cada km."
					value={value.perKmCents}
					onChange={(cents) => onChange({ ...value, perKmCents: cents ?? 0 })}
				/>
				<NumberInput
					label="Entrega até"
					description="Mais longe, não entrega."
					hideControls
					rightSection={<InputAddonComponent>km</InputAddonComponent>}
					rightSectionWidth={52}
					decimalSeparator=","
					decimalScale={1}
					min={0.5}
					max={100}
					step={0.5}
					value={value.maxDistanceKm}
					onChange={(next) => onChange({ ...value, maxDistanceKm: toNumber(next) })}
				/>
			</div>
			<NoticeComponent>
				Exemplos:{' '}
				{examples.map((example, index) => (
					<span key={example}>
						<span className={`${block}__examples`}>{example}</span>
						{index < examples.length - 1 ? ', ' : '. '}
					</span>
				))}
				A distância é estimada em linha reta entre a loja e o endereço, com 30% a mais para as ruas.
			</NoticeComponent>
		</div>
	)
}
