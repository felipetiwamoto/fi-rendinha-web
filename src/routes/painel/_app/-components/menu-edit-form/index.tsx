import { Alert, Button, Group, Modal, Stack, Switch, TextInput, Textarea } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { menusApi } from '../../../../../api/catalog/index.ts'
import type { Menu } from '../../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { fieldError } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { MenuEditFormComponentProps, MenuEditFormValues } from './types.ts'

const block = 'menu_edit_form_component'

const schema = z.object({
	name: z.string().trim().min(2, 'Informe o nome do cardápio.').max(60, 'Use até 60 caracteres.'),
	description: z.string().trim().max(200, 'Use até 200 caracteres.'),
	active: z.boolean(),
})

/** Renderize com key={menu.id}. */
export const MenuEditFormComponent = ({ menu, onClose }: MenuEditFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const update = useMutation({
		mutationFn: async (values: MenuEditFormValues): Promise<Menu> => {
			const menuId = menu?.id ?? ''
			const updated = await menusApi.update(menuId, { name: values.name, description: values.description })
			if (values.active === updated.active) return updated
			return values.active ? menusApi.activate(menuId) : menusApi.deactivate(menuId)
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.menus })
			showSuccessNotification('Cardápio atualizado.')
			onClose()
		},
	})

	const form = useForm({
		defaultValues: { name: menu?.name ?? '', description: menu?.description ?? '', active: menu?.active ?? false },
		validators: { onChange: schema },
		onSubmit: ({ value }) =>
			update.mutate({ name: value.name.trim(), description: value.description.trim(), active: value.active }),
	})

	return (
		<Modal className={block} opened={menu !== null} onClose={onClose} title="Editar cardápio" centered>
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
								label="Descrição (opcional)"
								autosize
								minRows={2}
								value={field.state.value}
								onChange={(event) => field.handleChange(event.currentTarget.value)}
								onBlur={field.handleBlur}
								error={fieldError(field.state.meta)}
							/>
						)}
					</form.Field>
					<form.Field name="active">
						{(field) => (
							<Switch
								label="Ativo"
								description={
									menu?.active
										? 'Desativar deixa a loja sem cardápio até você ativar outro.'
										: 'Ativar desativa o cardápio ativo atual.'
								}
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
