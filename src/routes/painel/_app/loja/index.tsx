import { Alert, Button, Group, NumberInput, Select, Skeleton, TextInput } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { z } from 'zod'
import type { DeliveryAddress } from '../../../../api/orders/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { myStoreApi } from '../../../../api/stores/index.ts'
import { DeliveryAddressFieldsComponent } from '../../../../components/delivery-address-fields/index.tsx'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { PhoneInputComponent } from '../../../../components/ui/phone-input/index.tsx'
import type { GeoPoint } from '../../../../domain/delivery-fee/types.ts'
import {
	EMPTY_DELIVERY_ADDRESS,
	collectFieldErrors,
	deliveryAddressSchema,
	phoneSchema,
} from '../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { StoreMapCardComponent } from '../-components/store-map-card/index.tsx'
import './styles.css'
import type { CoordinateValue, StoreProfileFormComponentProps, StoreProfilePageProps } from './types.ts'

const block = 'store_profile_page'

const TIMEZONES = [
	{ value: 'America/Sao_Paulo', label: 'Brasília (São Paulo, Rio, Sul, Nordeste)' },
	{ value: 'America/Manaus', label: 'Amazonas (Manaus)' },
	{ value: 'America/Cuiaba', label: 'Mato Grosso (Cuiabá)' },
	{ value: 'America/Rio_Branco', label: 'Acre (Rio Branco)' },
	{ value: 'America/Noronha', label: 'Fernando de Noronha' },
]

const nameSchema = z.string().trim().min(2, 'Informe o nome da loja.').max(60, 'Use até 60 caracteres.')

const latitudeSchema = z.number().min(-90, 'Latitude inválida.').max(90, 'Latitude inválida.')
const longitudeSchema = z.number().min(-180, 'Longitude inválida.').max(180, 'Longitude inválida.')

const firstError = (result: { error?: z.ZodError }): string | undefined => {
	return result.error?.issues[0]?.message
}

const toCoordinate = (value: string | number): CoordinateValue => {
	return typeof value === 'number' ? value : ''
}

const toLocation = (latitude: CoordinateValue, longitude: CoordinateValue): GeoPoint | null => {
	if (latitude === '' || longitude === '') return null

	return { latitude, longitude }
}

/** CEP em branco = loja sem endereço (só entrega, por exemplo). */
const isAddressBlank = (address: DeliveryAddress): boolean => {
	return address.postalCode === '' && address.street.trim() === ''
}

const StoreProfileFormComponent = ({ initial }: StoreProfileFormComponentProps): JSX.Element => {
	const [name, setName] = useState<string>(initial.name)
	const [phone, setPhone] = useState<string>(initial.phone)
	const [timezone, setTimezone] = useState<string>(initial.timezone)
	const [address, setAddress] = useState<DeliveryAddress>(initial.address ?? EMPTY_DELIVERY_ADDRESS)
	const [latitude, setLatitude] = useState<CoordinateValue>(initial.location?.latitude ?? '')
	const [longitude, setLongitude] = useState<CoordinateValue>(initial.location?.longitude ?? '')
	const [isAdjustingLocation, setIsAdjustingLocation] = useState<boolean>(false)
	const [submitted, setSubmitted] = useState<boolean>(false)

	const queryClient = useQueryClient()

	const save = useMutation({
		mutationFn: myStoreApi.updateProfile,
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.storeProfile, saved)
			// o servidor pode ter achado um ponto novo pelo endereço
			setLatitude(saved.location?.latitude ?? '')
			setLongitude(saved.location?.longitude ?? '')
			setIsAdjustingLocation(false)
			showSuccessNotification('Dados da loja salvos.')
		},
	})

	const hasAddress = !isAddressBlank(address)
	const errors = {
		name: firstError(nameSchema.safeParse(name)),
		phone: firstError(phoneSchema.safeParse(phone)),
		latitude: latitude === '' ? undefined : firstError(latitudeSchema.safeParse(latitude)),
		longitude: longitude === '' ? undefined : firstError(longitudeSchema.safeParse(longitude)),
	}
	const addressErrors = hasAddress
		? collectFieldErrors<keyof DeliveryAddress>(deliveryAddressSchema.safeParse(address).error)
		: {}
	const hasErrors = Object.values(errors).some(Boolean) || Object.keys(addressErrors).length > 0
	const savedLocation = initial.location

	const submit = (): void => {
		setSubmitted(true)
		if (hasErrors) return

		save.mutate({
			name: name.trim(),
			slug: initial.slug,
			phone: phone.replace(/\D/g, ''),
			address: hasAddress ? deliveryAddressSchema.parse(address) : null,
			timezone,
			location: toLocation(latitude, longitude),
		})
	}

	const renderCoordinateField = (
		label: string,
		value: CoordinateValue,
		onChange: (next: CoordinateValue) => void,
		error: string | undefined,
	): JSX.Element => (
		<NumberInput
			label={label}
			decimalScale={6}
			hideControls
			value={value}
			onChange={(next) => onChange(toCoordinate(next))}
			error={submitted ? error : undefined}
		/>
	)

	return (
		<form
			className={`${block}__form`}
			onSubmit={(event) => {
				event.preventDefault()
				submit()
			}}
			noValidate
		>
			<div className={`${block}__content`}>
				<CardComponent padding="md" className={`${block}__section`}>
					<CardComponent.Header title="Loja" />
					<TextInput
						label="Nome da loja"
						value={name}
						onChange={(event) => setName(event.currentTarget.value)}
						error={submitted ? errors.name : undefined}
					/>
					<PhoneInputComponent
						label="WhatsApp da loja"
						description="Com DDD. É por aqui que os clientes falam com você."
						value={phone}
						onChange={setPhone}
						error={submitted ? errors.phone : undefined}
					/>
					<Select
						label="Fuso horário"
						description="Decide quando a loja abre e fecha."
						data={TIMEZONES}
						allowDeselect={false}
						value={timezone}
						onChange={(value) => setTimezone(value ?? timezone)}
					/>
				</CardComponent>

				<CardComponent padding="md" className={`${block}__section`}>
					<CardComponent.Header
						title="Endereço"
						description="Aparece na página para retirada e consumo no local, e é a origem da distância da entrega. Deixe o CEP em branco se a loja não atende no local."
					/>
					<DeliveryAddressFieldsComponent
						value={address}
						errors={submitted ? addressErrors : {}}
						onChange={setAddress}
					/>
					{hasAddress && (isAdjustingLocation || (!savedLocation && initial.address)) && (
						<>
							<p className={`${block}__hint`}>
								No Google Maps, clique com o botão direito no ponto da loja e copie os dois números que
								aparecem. Se você mudar o endereço, o ponto é buscado de novo.
							</p>
							<Group grow>
								{renderCoordinateField('Latitude', latitude, setLatitude, errors.latitude)}
								{renderCoordinateField('Longitude', longitude, setLongitude, errors.longitude)}
							</Group>
						</>
					)}
				</CardComponent>

				{save.error && <Alert color="red">{save.error.message}</Alert>}

				<div className={`${block}__footer`}>
					<Button type="submit" loading={save.isPending}>
						Salvar dados
					</Button>
				</div>
			</div>

			<aside className={`${block}__aside`}>
				<StoreMapCardComponent
					location={savedLocation}
					hasAddress={hasAddress}
					onAdjust={() => setIsAdjustingLocation(true)}
				/>
			</aside>
		</form>
	)
}

const StoreProfilePage = (_props: StoreProfilePageProps): JSX.Element => {
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	return (
		<>
			<PageHeaderComponent
				title="Dados da loja"
				description="Nome, contato e endereço. Vale para o cardápio e para os serviços."
			/>
			{profile.error && <Alert color="red">{profile.error.message}</Alert>}
			{profile.isLoading && <Skeleton height={480} radius="lg" />}
			{profile.data && <StoreProfileFormComponent key={profile.data.id} initial={profile.data} />}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/loja/')({ component: StoreProfilePage })
