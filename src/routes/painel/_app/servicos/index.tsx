import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { servicesApi } from '../../../../api/services/index.ts'
import type { Service } from '../../../../api/services/types.ts'
import { isServicesFeatureEnabled } from '../../../../api/stores/index.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { CatalogListLayoutComponent } from '../-components/catalog-list-layout/index.tsx'
import { ServiceCreateFormComponent } from '../-components/service-create-form/index.tsx'
import { ServiceEditFormComponent } from '../-components/service-edit-form/index.tsx'
import { ServiceRemoveConfirmComponent } from '../-components/service-remove-confirm/index.tsx'
import { ServiceTableComponent } from '../-components/service-table/index.tsx'
import type { ServicesPageProps } from './types.ts'

const ServicesPage = (_props: ServicesPageProps): JSX.Element => {
	const [editing, setEditing] = useState<Service | null>(null)
	const [removing, setRemoving] = useState<Service | null>(null)

	const services = useQuery({ queryKey: queryKeys.services, queryFn: servicesApi.list })
	const items = services.data ?? []

	return (
		<>
			<PageHeaderComponent
				title="Serviços"
				description={
					<>
						O que o cliente pode agendar com hora marcada. Os horários livres vêm da{' '}
						<Link to="/painel/servicos/agenda">agenda de serviços</Link>.
					</>
				}
			/>

			<CatalogListLayoutComponent aside={<ServiceCreateFormComponent />}>
				<QueryStateComponent
					isLoading={services.isLoading}
					error={services.error}
					isEmpty={items.length === 0}
					emptyTitle="Nenhum serviço ainda"
					emptyDescription="Cadastre no cartão ao lado o que você atende com hora marcada: nome, duração e preço."
					onRetry={() => void services.refetch()}
				>
					<CardComponent padding="none">
						<ServiceTableComponent services={items} onEdit={setEditing} onRemove={setRemoving} />
					</CardComponent>
				</QueryStateComponent>
			</CatalogListLayoutComponent>

			<ServiceEditFormComponent key={editing?.id} service={editing} onClose={() => setEditing(null)} />
			<ServiceRemoveConfirmComponent service={removing} onClose={() => setRemoving(null)} />
		</>
	)
}

export const Route = createFileRoute('/painel/_app/servicos/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: ServicesPage,
})
