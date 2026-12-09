import { Loader, TextInput } from '@mantine/core'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type JSX } from 'react'
import type { DeliveryAddress } from '../../api/orders/types.ts'
import { lookupPostalCode } from '../../api/postal-code/index.ts'
import { queryKeys } from '../../api/query-keys.ts'
import { formatPostalCode } from '../../utils/format/index.ts'
import './styles.css'
import type { DeliveryAddressFieldsComponentProps, PostalCodeLookupStatus } from './types.ts'

const block = 'delivery_address_fields_component'

const FIND_POSTAL_CODE_URL = 'https://buscacepinter.correios.com.br/app/endereco/index.php'

const LOOKUP_MESSAGES: Partial<Record<PostalCodeLookupStatus, string>> = {
	not_found: 'Não achamos esse CEP. Confira os números ou preencha o endereço abaixo.',
	unavailable: 'Não deu para buscar o CEP agora. Preencha o endereço abaixo.',
}

/**
 * Endereço de entrega, usado no checkout e em "Meus dados". Começa só com o CEP: ao completar os 8
 * números, busca rua, bairro, cidade e estado e mostra o resto do formulário.
 */
export const DeliveryAddressFieldsComponent = ({
	value,
	errors,
	onChange,
}: DeliveryAddressFieldsComponentProps): JSX.Element => {
	const [status, setStatus] = useState<PostalCodeLookupStatus>('idle')

	const queryClient = useQueryClient()
	const numberRef = useRef<HTMLInputElement>(null)
	const streetRef = useRef<HTMLInputElement>(null)
	// a busca termina depois de outras digitações: sempre completar a partir do valor mais recente
	const latestValue = useRef<DeliveryAddress>(value)
	const latestPostalCode = useRef<string>(value.postalCode)

	useEffect(() => {
		latestValue.current = value
	}, [value])

	const hasSavedAddress = value.street.trim() !== ''
	const showDetails = hasSavedAddress || (status !== 'idle' && status !== 'loading')

	const update = (key: keyof DeliveryAddress, text: string): void => {
		onChange({ ...value, [key]: text })
	}

	const fillFromPostalCode = async (postalCode: string): Promise<void> => {
		setStatus('loading')

		try {
			const found = await queryClient.fetchQuery({
				queryKey: queryKeys.postalCode(postalCode),
				queryFn: () => lookupPostalCode(postalCode),
				staleTime: Infinity,
			})
			if (latestPostalCode.current !== postalCode) return

			if (!found) {
				setStatus('not_found')
				return
			}

			onChange({ ...latestValue.current, ...found })
			setStatus('found')
			// com a rua preenchida, o próximo campo útil é o número
			requestAnimationFrame(() => (found.street ? numberRef : streetRef).current?.focus())
		} catch {
			if (latestPostalCode.current === postalCode) setStatus('unavailable')
		}
	}

	const changePostalCode = (text: string): void => {
		const postalCode = text.replace(/\D/g, '').slice(0, 8)
		latestPostalCode.current = postalCode
		onChange({ ...value, postalCode })

		if (postalCode.length === 8) {
			void fillFromPostalCode(postalCode)
			return
		}

		if (status !== 'idle') setStatus('idle')
	}

	return (
		<div className={block}>
			<div className={`${block}__postal_code`}>
				<TextInput
					className={`${block}__postal_code_input`}
					label="CEP"
					inputMode="numeric"
					autoComplete="postal-code"
					placeholder="00.000-000"
					value={formatPostalCode(value.postalCode)}
					onChange={(event) => changePostalCode(event.currentTarget.value)}
					rightSection={status === 'loading' ? <Loader size="xs" /> : null}
					error={errors.postalCode}
				/>
				<a className={`${block}__link`} href={FIND_POSTAL_CODE_URL} target="_blank" rel="noopener noreferrer">
					Não sei meu CEP
				</a>
			</div>

			{LOOKUP_MESSAGES[status] && <p className={`${block}__message`}>{LOOKUP_MESSAGES[status]}</p>}

			{showDetails && (
				<>
					<div className={`${block}__row ${block}__row--street`}>
						<TextInput
							ref={streetRef}
							label="Rua"
							autoComplete="address-line1"
							value={value.street}
							onChange={(event) => update('street', event.currentTarget.value)}
							error={errors.street}
						/>
						<TextInput
							ref={numberRef}
							label="Número"
							inputMode="numeric"
							value={value.number}
							onChange={(event) => update('number', event.currentTarget.value)}
							error={errors.number}
						/>
					</div>
					<div className={`${block}__row ${block}__row--city`}>
						<TextInput
							label="Estado"
							autoComplete="address-level1"
							maxLength={2}
							value={value.state}
							onChange={(event) => update('state', event.currentTarget.value.toUpperCase())}
							error={errors.state}
						/>
						<TextInput
							label="Cidade"
							autoComplete="address-level2"
							value={value.city}
							onChange={(event) => update('city', event.currentTarget.value)}
							error={errors.city}
						/>
						<TextInput
							className={`${block}__district`}
							label="Bairro"
							value={value.district}
							onChange={(event) => update('district', event.currentTarget.value)}
							error={errors.district}
						/>
					</div>
					<TextInput
						label="Complemento"
						description="Opcional. Apartamento, bloco, fundos."
						autoComplete="address-line2"
						value={value.complement}
						onChange={(event) => update('complement', event.currentTarget.value)}
						error={errors.complement}
					/>
				</>
			)}
		</div>
	)
}
