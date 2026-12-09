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
import type { MenuCreateFormComponentProps, MenuCreateFormValues } from './types.ts'

const block = 'menu_create_form_component'

const schema = z.object({
	name: z.string().trim().min(2, 'Informe o nome do cardápio.').max(60, 'Use até 60 caracteres.'),
	description: z.string().trim().max(200, 'Use até 200 caracteres.'),
	active: z.boolean(),
})

const DEFAULT_VALUES: MenuCreateFormValues = { name: '', description: '', active: false }

export const MenuCreateFormComponent = ({ opened, onCreated, onClose }: MenuCreateFormComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const create = useMutation({
		mutationFn: async (values: MenuCreateFormValues): Promise<Menu> => {
			const menu = await menusApi.create({ name: values.name, description: values.description })
			if (!values.active) return menu
			return menusApi.activate(menu.id)
		},
		onSuccess: async (menu) => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.menus })
			showSuccessNotification('Cardápio criado. Agora escolha os produtos dele.')
			close()
			onCreated(menu)
		},
	})

	const form = useForm({
		defaultValues: DEFAULT_VALUES,
		validators: { onChange: schema },
		onSubmit: ({ value }) =>
			create.mutate({ name: value.name.trim(), description: value.description.trim(), active: value.active }),
	})

	const close = (): void => {
		form.reset()
		create.reset()
		onClose()
	}

	return (
		<Modal className={block} opened={opened} onClose={close} title="Novo cardápio" centered>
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
								placeholder="Cardápio do almoço"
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
								label="Ativar agora"
								description="O cardápio ativo atual será desativado."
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
							Criar cardápio
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	)
}
