import type { DeliveryAddress } from '../../api/orders/types.ts'

export type DeliveryAddressFieldsComponentProps = {
	value: DeliveryAddress
	errors: Partial<Record<keyof DeliveryAddress, string>>
	onChange: (address: DeliveryAddress) => void
}

/** Andamento da busca do CEP digitado. */
export type PostalCodeLookupStatus = 'idle' | 'loading' | 'found' | 'not_found' | 'unavailable'
