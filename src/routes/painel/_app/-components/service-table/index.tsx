import { Button, Switch, Table } from '@mantine/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { servicesApi } from '../../../../../api/services/index.ts'
import type { Service } from '../../../../../api/services/types.ts'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { formatDurationMinutes } from '../../../../../utils/format/index.ts'
import { showErrorNotification } from '../../../../../utils/notifications/index.ts'
import './styles.css'
import type { ServiceTableComponentProps } from './types.ts'

const block = 'service_table_component'

/** Serviços em linhas, com o interruptor de ativo à mão, como na tabela de produtos. */
export const ServiceTableComponent = ({ services, onEdit, onRemove }: ServiceTableComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const toggle = useMutation({
		mutationFn: (service: Service) => {
			const { id, ...input } = service
			return servicesApi.update(id, { ...input, active: !service.active })
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.services }),
		onError: (error) => showErrorNotification(error),
	})

	return (
		<Table.ScrollContainer className={block} minWidth={620}>
			<Table highlightOnHover>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Serviço</Table.Th>
						<Table.Th>Duração</Table.Th>
						<Table.Th className={`${block}__head--number`}>Preço</Table.Th>
						<Table.Th>Ativo</Table.Th>
						<Table.Th>
							<span className="visually-hidden">Ações</span>
						</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{services.map((service) => {
						const isToggling = toggle.isPending && toggle.variables.id === service.id
						const active = isToggling ? !service.active : service.active

						return (
							<Table.Tr key={service.id}>
								<Table.Td>
									<span className={`${block}__name`}>{service.name}</span>
									{service.description && (
										<span className={`${block}__description`}>{service.description}</span>
									)}
								</Table.Td>
								<Table.Td className={`${block}__duration`}>
									{formatDurationMinutes(service.durationMinutes)}
								</Table.Td>
								<Table.Td className={`${block}__price`}>{formatMoney(service.priceCents)}</Table.Td>
								<Table.Td>
									<Switch
										aria-label={`${service.name} disponível para agendar`}
										checked={active}
										disabled={isToggling}
										onChange={() => toggle.mutate(service)}
									/>
								</Table.Td>
								<Table.Td className={`${block}__actions`}>
									<Button variant="default" size="sm" onClick={() => onEdit(service)}>
										Editar
									</Button>
									<Button variant="subtle" color="red" size="sm" onClick={() => onRemove(service)}>
										Remover
									</Button>
								</Table.Td>
							</Table.Tr>
						)
					})}
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	)
}
