import { Alert, Button, Group, Modal, Stack, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { categoriesApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { CategoryEditFormComponentProps } from './types.ts'

const block = 'category_edit_form_component'

/** Renderize com key={category.id}: os valores iniciais vêm da categoria aberta. */
export const CategoryEditFormComponent = ({
	category,
	existingNames,
	onClose,
}: CategoryEditFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()
	const otherNames = existingNames.filter((name) => name !== category?.name.toLowerCase())

	const schema = z.object({
		name: z
			.string()
			.trim()
			.min(2, 'Informe o nome da categoria.')
			.max(40, 'Use até 40 caracteres.')
			.refine((name) => !otherNames.includes(name.toLowerCase()), 'Já existe uma categoria com esse nome.'),
	})

	const update = useMutation({
		mutationFn: (name: string) => categoriesApi.update(category?.id ?? '', { name }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.categories })
			showSuccessNotification('Categoria atualizada.')
			onClose()
		},
	})

	const form = useForm({
		defaultValues: { name: category?.name ?? '' },
		validators: { onChange: schema },
		onSubmit: ({ value }) => update.mutate(value.name.trim()),
	})

	return (
		<Modal className={block} opened={category !== null} onClose={onClose} title="Editar categoria" centered>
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
								data-autofocus
								value={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.value)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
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
