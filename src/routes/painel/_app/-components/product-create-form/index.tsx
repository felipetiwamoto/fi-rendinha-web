import { Alert, Button, Group, Modal, MultiSelect, Stack, Switch, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { productsApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError, priceSchema } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { MoneyInputComponent } from '../../../../../components/ui/money-input/index.tsx'
import type { ProductCreateFormComponentProps, ProductCreateFormValues } from './types.ts'

const block = 'product_create_form_component'

const schema = z.object({
	name: z.string().trim().min(2, 'Informe o nome do produto.').max(80, 'Use até 80 caracteres.'),
	description: z.string().trim().max(500, 'Use até 500 caracteres.'),
	price: priceSchema,
	categoryIds: z.array(z.string()).min(1, 'Escolha pelo menos uma categoria.'),
	tagIds: z.array(z.string()),
	active: z.boolean(),
})

const DEFAULT_VALUES: ProductCreateFormValues = {
	name: '',
	description: '',
	price: null,
	categoryIds: [],
	tagIds: [],
	active: true,
}

export const ProductCreateFormComponent = ({
	opened,
	categories,
	tags,
	onClose,
}: ProductCreateFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const create = useMutation({
		mutationFn: productsApi.create,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.products })
			showSuccessNotification('Produto criado. Adicione-o a um cardápio para aparecer na loja.')
			close()
		},
	})

	const form = useForm({
		defaultValues: DEFAULT_VALUES,
		validators: { onChange: schema },
		onSubmit: ({ value }) =>
			create.mutate({
				name: value.name.trim(),
				description: value.description.trim(),
				priceCents: value.price ?? 0,
				categoryIds: value.categoryIds,
				tagIds: value.tagIds,
				active: value.active,
			}),
	})

	const close = (): void => {
		form.reset()
		create.reset()
		onClose()
	}

	return (
		<Modal className={block} opened={opened} onClose={close} title="Novo produto" centered size="lg">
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
								description="Peso, ingredientes, o que vem junto."
								autosize
								minRows={3}
								value={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.value)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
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
					<form.Field name="categoryIds">
						{(field) => (
							<MultiSelect
								label="Categorias"
								description="O produto aparece em cada seção escolhida."
								data={categories.map((category) => ({ value: category.id, label: category.name }))}
								searchable
								value={field.state.value}
								onChange={field.handleChange}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
					<form.Field name="tagIds">
						{(field) => (
							<MultiSelect
								label="Tags"
								data={tags.map((tag) => ({ value: tag.id, label: tag.name }))}
								searchable
								value={field.state.value}
								onChange={field.handleChange}
								onBlur={field.handleBlur}
							/>
						)}
					</form.Field>
					<form.Field name="active">
						{(field) => (
							<Switch
								label="Ativo"
								description="Inativo some da loja mesmo estando num cardápio."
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
							Criar produto
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	)
}
