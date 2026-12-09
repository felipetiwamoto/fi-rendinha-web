import { Alert, Button, Group, Stack, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import './styles.css'
import type { PageCopyFormComponentProps } from './types.ts'

const block = 'page_copy_form_component'

const schema = z.object({
	title: z.string().trim().min(2, 'Informe o título.').max(60, 'Use até 60 caracteres.'),
	description: z.string().trim().max(300, 'Use até 300 caracteres.'),
})

/** Título e descrição do topo de uma página pública (cardápio ou serviços). */
export const PageCopyFormComponent = ({ initial, publicPath, onSave }: PageCopyFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const save = useMutation({
		mutationFn: onSave,
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.storeProfile, saved)
			showSuccessNotification('Texto da página salvo.')
		},
	})

	const form = useForm({
		defaultValues: { title: initial.title, description: initial.description },
		validators: { onChange: schema },
		onSubmit: ({ value }) => save.mutate({ title: value.title.trim(), description: value.description.trim() }),
	})

	return (
		<form
			className={block}
			onSubmit={(event) => {
				event.preventDefault()
				void form.handleSubmit()
			}}
		>
			<Stack>
				{save.error && <Alert color="red">{save.error.message}</Alert>}
				<form.Field name="title">
					{(field) => (
						<TextInput
							label="Título"
							description="O nome grande no topo da página."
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
							description="Uma ou duas frases logo abaixo do título."
							autosize
							minRows={2}
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<Group justify="space-between">
					<a className={`${block}__link`} href={publicPath} target="_blank" rel="noopener noreferrer">
						Ver a página
					</a>
					<Button type="submit" loading={save.isPending}>
						Salvar texto
					</Button>
				</Group>
			</Stack>
		</form>
	)
}
