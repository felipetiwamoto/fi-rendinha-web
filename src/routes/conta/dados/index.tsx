import { Alert, Button, Group, Skeleton, Stack, Switch, TextInput } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { AccountType } from '../../../api/auth/enums.ts'
import { authApi } from '../../../api/auth/index.ts'
import { customerProfileApi } from '../../../api/customer-profile/index.ts'
import type { CustomerProfile } from '../../../api/customer-profile/types.ts'
import type { DeliveryAddress } from '../../../api/orders/types.ts'
import { queryKeys } from '../../../api/query-keys.ts'
import { DeliveryAddressFieldsComponent } from '../../../components/delivery-address-fields/index.tsx'
import { CardComponent } from '../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../components/ui/page-header/index.tsx'
import { PhoneInputComponent } from '../../../components/ui/phone-input/index.tsx'
import {
	EMPTY_DELIVERY_ADDRESS,
	collectFieldErrors,
	deliveryAddressSchema,
	personNameSchema,
	phoneSchema,
} from '../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../utils/notifications/index.ts'
import './styles.css'
import type { CustomerDataFormComponentProps, CustomerDataPageProps } from './types.ts'

const block = 'customer_data_page'

const CustomerDataFormComponent = ({ initial, email }: CustomerDataFormComponentProps): JSX.Element => {
	const [name, setName] = useState<string>(initial.name)
	const [phone, setPhone] = useState<string>(initial.phone)
	const [hasAddress, setHasAddress] = useState<boolean>(initial.address !== null)
	const [address, setAddress] = useState<DeliveryAddress>(initial.address ?? EMPTY_DELIVERY_ADDRESS)
	const [submitted, setSubmitted] = useState<boolean>(false)
	const queryClient = useQueryClient()

	const save = useMutation({
		mutationFn: customerProfileApi.update,
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.customerProfile, saved)
			showSuccessNotification('Dados salvos.')
		},
	})

	const nameError = personNameSchema.safeParse(name).error?.issues[0]?.message
	// telefone é opcional aqui; ele é pedido de novo no checkout
	const phoneError = phone.trim() ? phoneSchema.safeParse(phone).error?.issues[0]?.message : undefined
	const addressErrors = collectFieldErrors<keyof DeliveryAddress>(deliveryAddressSchema.safeParse(address).error)
	const hasErrors = Boolean(nameError || phoneError) || (hasAddress && Object.keys(addressErrors).length > 0)

	const submit = (): void => {
		setSubmitted(true)
		if (hasErrors) return
		save.mutate({
			name: name.trim(),
			phone: phone.replace(/\D/g, ''),
			address: hasAddress ? deliveryAddressSchema.parse(address) : null,
		})
	}

	return (
		<form
			className={`${block}__form`}
			onSubmit={(event) => {
				event.preventDefault()
				submit()
			}}
			noValidate
		>
			<Stack gap="lg">
				<CardComponent padding="md" className={`${block}__section`}>
					<CardComponent.Header title="Contato" />
					<TextInput
						label="Nome"
						description="Vai nos seus pedidos e na mensagem do WhatsApp."
						autoComplete="name"
						value={name}
						onChange={(event) => setName(event.currentTarget.value)}
						error={submitted ? nameError : undefined}
					/>
					<TextInput label="E-mail" description="É o seu login; não muda por aqui." value={email} readOnly />
					<PhoneInputComponent
						label="WhatsApp"
						value={phone}
						onChange={setPhone}
						error={submitted ? phoneError : undefined}
					/>
				</CardComponent>

				<CardComponent padding="md" className={`${block}__section`}>
					<CardComponent.Header title="Endereço de entrega" />
					<Switch
						label="Guardar um endereço de entrega"
						description="Ele já vem preenchido quando você escolher entrega."
						checked={hasAddress}
						onChange={(event) => setHasAddress(event.currentTarget.checked)}
					/>
					{hasAddress && (
						<DeliveryAddressFieldsComponent
							value={address}
							errors={submitted ? addressErrors : {}}
							onChange={setAddress}
						/>
					)}
				</CardComponent>

				{save.error && <Alert color="red">{save.error.message}</Alert>}

				<Group justify="flex-end">
					<Button type="submit" loading={save.isPending}>
						Salvar dados
					</Button>
				</Group>
			</Stack>
		</form>
	)
}

const CustomerDataPage = (_props: CustomerDataPageProps): JSX.Element => {
	const account = useQuery({ queryKey: queryKeys.authAccount(AccountType.CUSTOMER), queryFn: authApi.customer.me })
	const profile = useQuery({
		queryKey: queryKeys.customerProfile,
		queryFn: (): Promise<CustomerProfile> => customerProfileApi.get(),
		enabled: account.isSuccess,
	})

	const error = account.error ?? profile.error

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Meus dados"
				description="Usados para a loja saber quem pediu e como te achar."
			/>
			{error && <Alert color="red">{error.message}</Alert>}
			{!error && !(profile.data && account.data) && <Skeleton height={420} radius="md" />}
			{profile.data && account.data && (
				<CustomerDataFormComponent initial={profile.data} email={account.data.email} />
			)}
		</div>
	)
}

export const Route = createFileRoute('/conta/dados/')({ component: CustomerDataPage })
