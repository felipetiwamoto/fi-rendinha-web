import { Button, Group } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { servicesApi } from '../../../../api/services/index.ts'
import type { Service } from '../../../../api/services/types.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { formatMoney } from '../../../../domain/money/index.ts'
import { formatDurationMinutes } from '../../../../utils/format/index.ts'
import { ServiceCreateFormComponent } from '../-components/service-create-form/index.tsx'
import { ServiceEditFormComponent } from '../-components/service-edit-form/index.tsx'
import { ServiceRemoveConfirmComponent } from '../-components/service-remove-confirm/index.tsx'
import { isServicesFeatureEnabled } from '../../../../api/stores/index.ts'
import './styles.css'
import type { ServicesPageProps } from './types.ts'

const block = 'services_page'

const ServicesPage = (_props: ServicesPageProps): JSX.Element => {
	const [isCreating, setIsCreating] = useState<boolean>(false)
	const [editing, setEditing] = useState<Service | null>(null)
	const [removing, setRemoving] = useState<Service | null>(null)

	const services = useQuery({ queryKey: queryKeys.services, queryFn: servicesApi.list })
	const items = services.data ?? []

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Serviços"
				description={
					<>
						O que o cliente pode agendar com hora marcada. Os horários livres vêm da{' '}
						<Link to="/painel/servicos/agenda">agenda de serviços</Link>.
					</>
				}
				actions={<Button onClick={() => setIsCreating(true)}>Novo serviço</Button>}
			/>

			<QueryStateComponent
				isLoading={services.isLoading}
				error={services.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhum serviço ainda"
				emptyDescription="Cadastre o que você atende com hora marcada: nome, duração e preço."
				emptyAction={<Button onClick={() => setIsCreating(true)}>Cadastrar o primeiro serviço</Button>}
				onRetry={() => void services.refetch()}
			>
				<ul className={`${block}__list`}>
					{items.map((service) => (
						<li key={service.id} className={`${block}__item`}>
							<div className={`${block}__content`}>
								<p className={`${block}__name`}>
									{service.name}
									{!service.active && <span className={`${block}__inactive`}>Inativo</span>}
								</p>
								<p className={`${block}__description`}>{service.description}</p>
							</div>
							<p className={`${block}__meta num`}>{formatDurationMinutes(service.durationMinutes)}</p>
							<p className={`${block}__price num`}>{formatMoney(service.priceCents)}</p>
							<Group gap="xs" justify="flex-end" wrap="nowrap">
								<Button variant="default" size="xs" onClick={() => setEditing(service)}>
									Editar
								</Button>
								<Button variant="subtle" color="red" size="xs" onClick={() => setRemoving(service)}>
									Remover
								</Button>
							</Group>
						</li>
					))}
				</ul>
			</QueryStateComponent>

			<ServiceCreateFormComponent opened={isCreating} onClose={() => setIsCreating(false)} />
			<ServiceEditFormComponent key={editing?.id} service={editing} onClose={() => setEditing(null)} />
			<ServiceRemoveConfirmComponent service={removing} onClose={() => setRemoving(null)} />
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/servicos/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: ServicesPage,
})
