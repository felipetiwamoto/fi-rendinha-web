import { Alert, Skeleton } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { myStoreApi } from '../../../../../api/stores/index.ts'
import { PageHeaderComponent } from '../../../../../components/ui/page-header/index.tsx'
import { PageCopyFormComponent } from '../../-components/page-copy-form/index.tsx'
import type { MenuPageCopyPageProps } from './types.ts'

const MenuPageCopyPage = (_props: MenuPageCopyPageProps): JSX.Element => {
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	return (
		<>
			<PageHeaderComponent
				title="Página do cardápio"
				description="O título e a descrição que o cliente lê ao abrir o seu cardápio."
			/>
			{profile.error && <Alert color="red">{profile.error.message}</Alert>}
			{profile.isLoading && <Skeleton height={320} radius="lg" />}
			{profile.data && (
				<PageCopyFormComponent
					initial={profile.data.menuPage}
					storeName={profile.data.name}
					publicPath={`/loja/cardapio/${profile.data.publicSlug}`}
					onSave={myStoreApi.updateMenuPage}
				/>
			)}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/cardapios/pagina/')({ component: MenuPageCopyPage })
