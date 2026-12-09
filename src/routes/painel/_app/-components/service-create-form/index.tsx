import { Alert, Button, NumberInput, Switch, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { servicesApi } from '../../../../../api/services/index.ts'
import { fieldError, serviceSchema } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { InputAddonComponent } from '../../../../../components/ui/input-addon/index.tsx'
import { MoneyInputComponent } from '../../../../../components/ui/money-input/index.tsx'
import './styles.css'
import type { ServiceCreateFormComponentProps, ServiceFormValues } from './types.ts'

const block = 'service_create_form_component'

const DEFAULT_VALUES: ServiceFormValues = {
	name: '',
	description: '',
	price: null,
	durationMinutes: 60,
	active: true,
}

/** Cartão ao lado da lista de serviços: preencheu, criou, o formulário limpa para o próximo. */
export const ServiceCreateFormComponent = (_props: ServiceCreateFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const create = useMutation({
		mutationFn: servicesApi.create,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.services })
			showSuccessNotification('Serviço criado.')
			form.reset()
		},
	})

	const form = useForm({
		defaultValues: DEFAULT_VALUES,
		validators: { onSubmit: serviceSchema },
		onSubmit: ({ value }) =>
			create.mutate({
				name: value.name.trim(),
				description: value.description.trim(),
				priceCents: value.price ?? 0,
				durationMinutes: value.durationMinutes,
				active: value.active,
			}),
	})

	return (
		<CardComponent className={block} padding="md">
			<CardComponent.Header size="sm" title="Novo serviço" />
			<form
				className={`${block}__form`}
				noValidate
				onSubmit={(event) => {
					event.preventDefault()
					void form.handleSubmit()
				}}
			>
				{create.error && <Alert color="red">{create.error.message}</Alert>}
				<form.Field name="name">
					{(field) => (
						<TextInput
							label="Nome"
							placeholder="Ex.: Corte de cabelo"
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<form.Field name="description">
					{(field) => (
						<Textarea
							label="Descrição"
							description="O que está incluso e se o cliente precisa trazer algo."
							autosize
							minRows={2}
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<div className={`${block}__row`}>
					<form.Field name="price">
						{(field) => (
							<MoneyInputComponent
								label="Preço"
								value={field.state.value}
								onChange={field.handleChange}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
					<form.Field name="durationMinutes">
						{(field) => (
							<NumberInput
								label="Duração"
								hideControls
								rightSection={<InputAddonComponent>min</InputAddonComponent>}
								rightSectionWidth={52}
								min={5}
								step={5}
								value={field.state.value}
								onChange={(value) => field.handleChange(typeof value === 'number' ? value : 0)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
				</div>
				<form.Field name="active">
					{(field) => (
						<Switch
							label="Ativo"
							description="Inativo não aparece para o cliente agendar."
							checked={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.checked)}
						/>
					)}
				</form.Field>
				<Button type="submit" loading={create.isPending} fullWidth>
					Criar serviço
				</Button>
			</form>
		</CardComponent>
	)
}
