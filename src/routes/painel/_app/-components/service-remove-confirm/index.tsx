import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { servicesApi } from '../../../../../api/services/index.ts'
import { ConfirmDialogComponent } from '../../../../../components/ui/confirm-dialog/index.tsx'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import type { ServiceRemoveConfirmComponentProps } from './types.ts'

const block = 'service_remove_confirm_component'

export const ServiceRemoveConfirmComponent = ({
	service,
	onClose,
}: ServiceRemoveConfirmComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const remove = useMutation({
		mutationFn: () => servicesApi.remove(service?.id ?? ''),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.services })
			showSuccessNotification('Serviço removido.')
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
				opened={service !== null}
				title="Remover serviço"
				confirmLabel="Remover serviço"
				loading={remove.isPending}
				error={remove.error?.message}
				onConfirm={() => remove.mutate()}
				onClose={close}
			>
				<strong>{service?.name}</strong> sai do cadastro e o cliente não consegue mais agendar. Agendamentos já
				feitos continuam valendo. Para só pausar, deixe-o inativo.
			</ConfirmDialogComponent>
		</div>
	)
}
