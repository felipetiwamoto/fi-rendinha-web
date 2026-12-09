import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { productsApi } from '../../../../../api/catalog/index.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { ConfirmDialogComponent } from '../../../../../components/ui/confirm-dialog/index.tsx'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { ProductRemoveConfirmComponentProps } from './types.ts'

const block = 'product_remove_confirm_component'

export const ProductRemoveConfirmComponent = ({
	product,
	onClose,
}: ProductRemoveConfirmComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const remove = useMutation({
		mutationFn: () => productsApi.remove(product?.id ?? ''),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.products }),
				queryClient.invalidateQueries({ queryKey: queryKeys.menus }),
			])
			showSuccessNotification('Produto removido.')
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
				opened={product !== null}
				title="Remover produto"
				confirmLabel="Remover produto"
				loading={remove.isPending}
				error={remove.error?.message}
				onConfirm={() => remove.mutate()}
				onClose={close}
			>
				<strong>{product?.name}</strong> sai do cadastro e de todos os cardápios. Pedidos antigos continuam
				mostrando o produto como foi vendido. Para só esconder da loja, deixe-o inativo.
			</ConfirmDialogComponent>
		</div>
	)
}
