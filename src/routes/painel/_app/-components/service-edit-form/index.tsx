import { Alert, Button, Group, Modal, NumberInput, Stack, Switch, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { servicesApi } from '../../../../../api/services/index.ts'
import type { ServiceInput } from '../../../../../api/services/types.ts'
import { fieldError, serviceSchema } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { MoneyInputComponent } from '../../../../../components/ui/money-input/index.tsx'
import type { ServiceEditFormComponentProps } from './types.ts'

const block = 'service_edit_form_component'

/**
 * Renderize com key={service.id}. Agendamentos já feitos guardam a própria cópia do serviço,
 * então mudar preço ou duração aqui só vale para os próximos.
 */
export const ServiceEditFormComponent = ({ service, onClose }: ServiceEditFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const update = useMutation({
		mutationFn: (input: ServiceInput) => servicesApi.update(service?.id ?? '', input),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.services })
			showSuccessNotification('Serviço atualizado.')
			onClose()
		},
	})

	const form = useForm({
		defaultValues: {
			name: service?.name ?? '',
			description: service?.description ?? '',
			price: service?.priceCents ?? null,
			durationMinutes: service?.durationMinutes ?? 60,
			active: service?.active ?? true,
		},
		validators: { onChange: serviceSchema },
		onSubmit: ({ value }) =>
			update.mutate({
				name: value.name.trim(),
				description: value.description.trim(),
				priceCents: value.price ?? 0,
				durationMinutes: value.durationMinutes,
				active: value.active,
			}),
	})

	return (
		<Modal className={block} opened={service !== null} onClose={onClose} title="Editar serviço" centered size="lg">
			<form
				onSubmit={(event) => {
					event.preventDefault()
					void form.handleSubmit()
				}}
			>
				<Stack>
					{update.error && <Alert color="red">{update.error.message}</Alert>}
					<form.Field name="name">
						{(field) => (
							<TextInput
								label="Nome"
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
								checked={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.checked)}
							/>
						)}
					</form.Field>
					<Group justify="flex-end">
						<Button variant="default" onClick={onClose}>
							Cancelar
						</Button>
						<Button type="submit" loading={update.isPending}>
							Salvar
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	)
}
