import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { categoriesApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { ConfirmDialogComponent } from '../../../../../components/ui/confirm-dialog/index.tsx'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { CategoryRemoveConfirmComponentProps } from './types.ts'

const block = 'category_remove_confirm_component'

export const CategoryRemoveConfirmComponent = ({
	category,
	productCount,
	onClose,
}: CategoryRemoveConfirmComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const remove = useMutation({
		mutationFn: () => categoriesApi.remove(category?.id ?? ''),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
				queryClient.invalidateQueries({ queryKey: queryKeys.products }),
			])
			showSuccessNotification('Categoria removida.')
			close()
		},
	})

	const close = (): void => {
		remove.reset()
		onClose()
	}

	return (
		<div className={block}>
			<ConfirmDialogComponent
				opened={category !== null}
				title="Remover categoria"
				confirmLabel="Remover"
				loading={remove.isPending}
				error={remove.error?.message}
				onConfirm={() => remove.mutate()}
				onClose={close}
			>
				A categoria <strong>{category?.name}</strong> será removida.
				{productCount > 0 && ` Os ${productCount} produtos dela continuam cadastrados, só saem desta seção.`}
			</ConfirmDialogComponent>
		</div>
	)
}
