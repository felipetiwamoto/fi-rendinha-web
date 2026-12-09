import { Alert, Button, Group, Modal, Stack, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { categoriesApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { CategoryCreateFormComponentProps } from './types.ts'

const block = 'category_create_form_component'

export const CategoryCreateFormComponent = ({
	opened,
	existingNames,
	onClose,
}: CategoryCreateFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const schema = z.object({
		name: z
			.string()
			.trim()
			.min(2, 'Informe o nome da categoria.')
			.max(40, 'Use até 40 caracteres.')
			.refine((name) => !existingNames.includes(name.toLowerCase()), 'Já existe uma categoria com esse nome.'),
	})

	const create = useMutation({
		mutationFn: categoriesApi.create,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.categories })
			showSuccessNotification('Categoria criada.')
			close()
		},
	})

	const form = useForm({
		defaultValues: { name: '' },
		validators: { onChange: schema },
		onSubmit: ({ value }) => create.mutate({ name: value.name.trim() }),
	})

	const close = (): void => {
		form.reset()
		create.reset()
		onClose()
	}

	return (
		<Modal className={block} opened={opened} onClose={close} title="Nova categoria" centered>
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
								description="Vira uma seção na página da loja, ex.: Sobremesas."
								data-autofocus
								value={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.value)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
					<Group justify="flex-end">
						<Button variant="default" onClick={close}>
							Cancelar
						</Button>
						<Button type="submit" loading={create.isPending}>
							Criar categoria
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	)
}
