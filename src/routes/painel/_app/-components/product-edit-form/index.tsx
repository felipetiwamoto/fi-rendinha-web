import { Alert, Button, Group, Modal, MultiSelect, Stack, Switch, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { productsApi } from '../../../../../api/catalog/index.ts'
import type { ProductInput } from '../../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError, priceSchema } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { MoneyInputComponent } from '../../../../../components/ui/money-input/index.tsx'
import type { ProductEditFormComponentProps } from './types.ts'

const block = 'product_edit_form_component'

const schema = z.object({
	name: z.string().trim().min(2, 'Informe o nome do produto.').max(80, 'Use até 80 caracteres.'),
	description: z.string().trim().max(500, 'Use até 500 caracteres.'),
	price: priceSchema,
	categoryIds: z.array(z.string()).min(1, 'Escolha pelo menos uma categoria.'),
	tagIds: z.array(z.string()),
	active: z.boolean(),
})

/**
 * Renderize com key={product.id}. Mudar preço ou nome aqui não altera pedidos já feitos:
 * cada pedido guarda a própria cópia do produto.
 */
export const ProductEditFormComponent = ({
	product,
	categories,
	tags,
	onClose,
}: ProductEditFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const update = useMutation({
		mutationFn: (input: ProductInput) => productsApi.update(product?.id ?? '', input),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.products })
			showSuccessNotification('Produto atualizado.')
			onClose()
		},
	})

	const form = useForm({
		defaultValues: {
			name: product?.name ?? '',
			description: product?.description ?? '',
			price: product?.priceCents ?? null,
			categoryIds: product?.categoryIds ?? [],
			tagIds: product?.tagIds ?? [],
			active: product?.active ?? true,
		},
		validators: { onChange: schema },
		onSubmit: ({ value }) =>
			update.mutate({
				name: value.name.trim(),
				description: value.description.trim(),
				priceCents: value.price ?? 0,
				categoryIds: value.categoryIds,
				tagIds: value.tagIds,
				active: value.active,
			}),
	})

	return (
		<Modal className={block} opened={product !== null} onClose={onClose} title="Editar produto" centered size="lg">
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
