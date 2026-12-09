import { Alert, Button, Group, Modal, NumberInput, Stack, Switch, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { servicesApi } from '../../../../../api/services/index.ts'
import { fieldError, serviceSchema } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { MoneyInputComponent } from '../../../../../components/ui/money-input/index.tsx'
import type { ServiceCreateFormComponentProps, ServiceFormValues } from './types.ts'

const block = 'service_create_form_component'

const DEFAULT_VALUES: ServiceFormValues = {
	name: '',
	description: '',
	price: null,
	durationMinutes: 60,
	active: true,
}

export const ServiceCreateFormComponent = ({ opened, onClose }: ServiceCreateFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const create = useMutation({
		mutationFn: servicesApi.create,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.services })
			showSuccessNotification('Serviço criado.')
			close()
		},
	})

	const form = useForm({
		defaultValues: DEFAULT_VALUES,
		validators: { onChange: serviceSchema },
		onSubmit: ({ value }) =>
			create.mutate({
				name: value.name.trim(),
				description: value.description.trim(),
				priceCents: value.price ?? 0,
				durationMinutes: value.durationMinutes,
				active: value.active,
			}),
	})

	const close = (): void => {
		form.reset()
		create.reset()
		onClose()
	}

	return (
		<Modal className={block} opened={opened} onClose={close} title="Novo serviço" centered size="lg">
			<form
				onSubmit={(event) => {
					event.preventDefault()
					void form.handleSubmit()
				}}
			>
				<Stack>
					{create.error && <Alert color="red">{create.error.message}</Alert>}
					<form.Field name="name">
						{(field) => (
							<TextInput
								label="Nome"
								data-autofocus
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
								minRows={3}
								value={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.value)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
					<Group grow align="flex-start">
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
									description="Em minutos."
									suffix=" min"
									min={5}
									step={5}
									value={field.state.value}
									onChange={(value) => field.handleChange(typeof value === 'number' ? value : 0)}
									onBlur={field.handleBlur}
									error={fieldError(field.state.meta)}
								/>
							)}
						</form.Field>
					</Group>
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
					<Group justify="flex-end">
						<Button variant="default" onClick={close}>
							Cancelar
						</Button>
						<Button type="submit" loading={create.isPending}>
							Criar serviço
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	)
}
