import { Alert, Button, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { StoreMarkComponent } from '../../../../../components/ui/store-mark/index.tsx'
import { fieldError } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import './styles.css'
import type { PageCopyFormComponentProps } from './types.ts'

const block = 'page_copy_form_component'

const schema = z.object({
	title: z.string().trim().min(2, 'Informe o título.').max(60, 'Use até 60 caracteres.'),
	description: z.string().trim().max(300, 'Use até 300 caracteres.'),
})

/** Título e descrição do topo de uma página pública (cardápio ou serviços), com a prévia ao lado. */
export const PageCopyFormComponent = ({
	initial,
	storeName,
	publicPath,
	onSave,
}: PageCopyFormComponentProps): JSX.Element => {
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
		<div className={block}>
			<form
				className={`${block}__form`}
				noValidate
				onSubmit={(event) => {
					event.preventDefault()
					void form.handleSubmit()
				}}
			>
				<CardComponent padding="lg" className={`${block}__card`}>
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
								minRows={3}
								value={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.value)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
					<CardComponent.Footer>
						<Button
							variant="default"
							component="a"
							href={publicPath}
							target="_blank"
							rel="noopener noreferrer"
						>
							Ver a página
						</Button>
						<Button type="submit" loading={save.isPending}>
							Salvar texto
						</Button>
					</CardComponent.Footer>
				</CardComponent>
			</form>

			<CardComponent padding="md" tone="muted" className={`${block}__preview`}>
				<CardComponent.Header
					size="sm"
					title="Prévia"
					description="Assim o topo da página aparece para o cliente."
				/>
				<form.Subscribe selector={(state) => state.values}>
					{(values) => (
						<div className={`${block}__page`}>
							<div className={`${block}__store`}>
								<StoreMarkComponent name={storeName} size="sm" />
								<span className={`${block}__store_name`}>{storeName}</span>
							</div>
							<p className={`${block}__title`}>{values.title || 'Título da página'}</p>
							{values.description && <p className={`${block}__description`}>{values.description}</p>}
						</div>
					)}
				</form.Subscribe>
			</CardComponent>
		</div>
	)
}
