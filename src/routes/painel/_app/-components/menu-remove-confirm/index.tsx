import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { menusApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { ConfirmDialogComponent } from '../../../../../components/ui/confirm-dialog/index.tsx'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { MenuRemoveConfirmComponentProps } from './types.ts'

const block = 'menu_remove_confirm_component'

export const MenuRemoveConfirmComponent = ({ menu, onClose }: MenuRemoveConfirmComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const remove = useMutation({
		mutationFn: () => menusApi.remove(menu?.id ?? ''),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.menus })
			showSuccessNotification('Cardápio removido.')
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
				opened={menu !== null}
				title="Remover cardápio"
				confirmLabel="Remover cardápio"
				loading={remove.isPending}
				error={remove.error?.message}
				onConfirm={() => remove.mutate()}
				onClose={close}
			>
				{menu?.active
					? 'Este é o cardápio ativo. Ative outro antes de removê-lo, para a loja não ficar sem cardápio.'
					: `O cardápio ${menu?.name ?? ''} será removido. Os produtos continuam cadastrados.`}
			</ConfirmDialogComponent>
		</div>
	)
}
