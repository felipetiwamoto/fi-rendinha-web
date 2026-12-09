import { Alert, Button, TextInput } from '@mantine/core'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import type { JSX } from 'react'
import { z } from 'zod'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { fieldError } from '../../../../../utils/form/index.ts'
import './styles.css'
import type { NamedItemCreateCardComponentProps } from './types.ts'

const block = 'named_item_create_card_component'

/** Cartão ao lado da lista de categorias ou tags: um campo, um botão, e a lista cresce na hora. */
export const NamedItemCreateCardComponent = ({
	title,
	description,
	noun,
	placeholder,
	existingNames,
	onCreate,
}: NamedItemCreateCardComponentProps): JSX.Element => {
	const schema = z.object({
		name: z
			.string()
			.trim()
			.min(2, `Informe o nome da ${noun}.`)
			.max(40, 'Use até 40 caracteres.')
			.refine((name) => !existingNames.includes(name.toLowerCase()), `Já existe uma ${noun} com esse nome.`),
	})

	const create = useMutation({
		mutationFn: onCreate,
		onSuccess: () => form.reset(),
	})

	const form = useForm({
		defaultValues: { name: '' },
		validators: { onSubmit: schema },
		onSubmit: ({ value }) => create.mutate(value.name.trim()),
	})

	return (
		<CardComponent className={block} padding="md">
			<CardComponent.Header size="sm" title={title} description={description} />
			<form
				className={`${block}__form`}
				noValidate
				onSubmit={(event) => {
					event.preventDefault()
					void form.handleSubmit()
				}}
			>
				{create.error && <Alert color="red">{create.error.message}</Alert>}
				<form.Field name="name">
					{(field) => (
						<TextInput
							label="Nome"
							placeholder={placeholder}
							value={field.state.value}
							onChange={(event) => field.handleChange(event.currentTarget.value)}
							onBlur={field.handleBlur}
							error={fieldError(field.state.meta)}
						/>
					)}
				</form.Field>
				<Button type="submit" loading={create.isPending} fullWidth>
					Criar {noun}
				</Button>
			</form>
		</CardComponent>
	)
}
