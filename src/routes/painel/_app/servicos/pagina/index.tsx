import { Alert, Skeleton } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { isServicesFeatureEnabled, myStoreApi } from '../../../../../api/stores/index.ts'
import { PageHeaderComponent } from '../../../../../components/ui/page-header/index.tsx'
import { PageCopyFormComponent } from '../../-components/page-copy-form/index.tsx'
import type { ServicesPageCopyPageProps } from './types.ts'

const ServicesPageCopyPage = (_props: ServicesPageCopyPageProps): JSX.Element => {
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	return (
		<>
			<PageHeaderComponent
				title="Página de serviços"
				description="O título e a descrição que o cliente lê antes de escolher um horário."
			/>
			{profile.error && <Alert color="red">{profile.error.message}</Alert>}
			{profile.isLoading && <Skeleton height={320} radius="lg" />}
			{profile.data && (
				<PageCopyFormComponent
					initial={profile.data.servicesPage}
					storeName={profile.data.name}
					publicPath={`/loja/servicos/${profile.data.publicSlug}`}
					onSave={myStoreApi.updateServicesPage}
				/>
			)}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/servicos/pagina/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: ServicesPageCopyPage,
})
