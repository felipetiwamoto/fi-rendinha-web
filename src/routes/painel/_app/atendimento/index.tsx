import { Alert, Button, Group, Skeleton } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { getEnabledFulfillments, myStoreApi } from '../../../../api/stores/index.ts'
import type { FulfillmentSettings } from '../../../../api/stores/types.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { SwitchRowComponent } from '../../../../components/ui/switch-row/index.tsx'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { DeliveryPricingFieldsComponent } from '../-components/delivery-pricing-fields/index.tsx'
import './styles.css'
import type { FulfillmentFormComponentProps, FulfillmentOption, FulfillmentPageProps } from './types.ts'

const block = 'fulfillment_page'

const OPTIONS: FulfillmentOption[] = [
	{
		key: 'dineIn',
		label: 'Consumo no local',
		description: 'O cliente come ou bebe no seu espaço. Não pedimos endereço.',
	},
	{
		key: 'pickup',
		label: 'Retirada',
		description: 'O cliente busca o pedido na loja. Não pedimos endereço.',
	},
	{
		key: 'delivery',
		label: 'Entrega',
		description: 'Você leva até o cliente. A taxa sai da distância até o endereço do checkout.',
	},
]

const FulfillmentFormComponent = ({ initial }: FulfillmentFormComponentProps): JSX.Element => {
	const [draft, setDraft] = useState<FulfillmentSettings>(initial)
	const queryClient = useQueryClient()

	const save = useMutation({
		mutationFn: myStoreApi.updateFulfillmentSettings,
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.fulfillmentSettings, saved)
			showSuccessNotification('Modalidades salvas.')
		},
	})

	const enabledCount = getEnabledFulfillments(draft).length
	const changed = JSON.stringify(draft) !== JSON.stringify(initial)

	return (
		<div className={`${block}__form`}>
			{OPTIONS.map((option) => {
				const checked = draft[option.key]
				// a última modalidade ligada não pode ser desligada: a regra exige pelo menos uma
				const isLastEnabled = checked && enabledCount === 1

				return (
					<CardComponent key={option.key} padding="none" tone={checked ? 'success' : 'default'}>
						<div className={`${block}__option`}>
							<SwitchRowComponent
								title={option.label}
								description={
									isLastEnabled
										? 'Pelo menos uma modalidade precisa ficar ligada.'
										: option.description
								}
								checked={checked}
								disabled={isLastEnabled}
								onChange={(next) => setDraft({ ...draft, [option.key]: next })}
							/>
						</div>
						{option.key === 'delivery' && checked && (
							<div className={`${block}__fee`}>
								<DeliveryPricingFieldsComponent
									value={draft.deliveryPricing}
									onChange={(deliveryPricing) => setDraft({ ...draft, deliveryPricing })}
								/>
							</div>
						)}
					</CardComponent>
				)
			})}

			{save.error && <Alert color="red">{save.error.message}</Alert>}

			<Group justify="flex-end">
				<Button loading={save.isPending} disabled={!changed} onClick={() => save.mutate(draft)}>
					Salvar modalidades
				</Button>
			</Group>
		</div>
	)
}

const FulfillmentPage = (_props: FulfillmentPageProps): JSX.Element => {
	const settings = useQuery({ queryKey: queryKeys.fulfillmentSettings, queryFn: myStoreApi.getFulfillmentSettings })

	return (
		<>
			<PageHeaderComponent
				title="Modalidades de atendimento"
				description="Como o cliente recebe o pedido. Ele escolhe uma destas ao finalizar a compra."
			/>
			{settings.error && <Alert color="red">{settings.error.message}</Alert>}
			{settings.isLoading && <Skeleton height={320} radius="md" />}
			{settings.data && <FulfillmentFormComponent initial={settings.data} />}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/atendimento/')({ component: FulfillmentPage })
