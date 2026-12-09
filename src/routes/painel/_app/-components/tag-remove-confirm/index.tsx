import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { tagsApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { ConfirmDialogComponent } from '../../../../../components/ui/confirm-dialog/index.tsx'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { TagRemoveConfirmComponentProps } from './types.ts'

const block = 'tag_remove_confirm_component'

export const TagRemoveConfirmComponent = ({
	tag,
	productCount,
	onClose,
}: TagRemoveConfirmComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const remove = useMutation({
		mutationFn: () => tagsApi.remove(tag?.id ?? ''),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.tags }),
				queryClient.invalidateQueries({ queryKey: queryKeys.products }),
			])
			showSuccessNotification('Tag removida.')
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
				opened={tag !== null}
				title="Remover tag"
				confirmLabel="Remover"
				loading={remove.isPending}
				error={remove.error?.message}
				onConfirm={() => remove.mutate()}
				onClose={close}
			>
				A tag <strong>{tag?.name}</strong> será removida.
				{productCount > 0 &&
					` Ela sai dos ${productCount} produtos que a usam; os produtos continuam cadastrados.`}
			</ConfirmDialogComponent>
		</div>
	)
}
