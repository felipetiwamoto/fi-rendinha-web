import { Alert, Button, Group, Modal, Stack, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { tagsApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { TagEditFormComponentProps } from './types.ts'

const block = 'tag_edit_form_component'

/** Renderize com key={tag.id}: os valores iniciais vêm da tag aberta. */
export const TagEditFormComponent = ({ tag, existingNames, onClose }: TagEditFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()
	const otherNames = existingNames.filter((name) => name !== tag?.name.toLowerCase())

	const schema = z.object({
		name: z
			.string()
			.trim()
			.min(2, 'Informe o nome da tag.')
			.max(40, 'Use até 40 caracteres.')
			.refine((name) => !otherNames.includes(name.toLowerCase()), 'Já existe uma tag com esse nome.'),
	})

	const update = useMutation({
		mutationFn: (name: string) => tagsApi.update(tag?.id ?? '', { name }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.tags })
			showSuccessNotification('Tag atualizada.')
			onClose()
		},
	})

	const form = useForm({
		defaultValues: { name: tag?.name ?? '' },
		validators: { onChange: schema },
		onSubmit: ({ value }) => update.mutate(value.name.trim()),
	})

	return (
		<Modal className={block} opened={tag !== null} onClose={onClose} title="Editar tag" centered>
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
