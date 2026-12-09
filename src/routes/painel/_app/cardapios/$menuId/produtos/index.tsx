import { Anchor, Button } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { JSX } from 'react'
import { categoriesApi, menusApi, productsApi } from '../../../../../../api/catalog/index.ts'
import type { Menu } from '../../../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../../../components/ui/query-state/index.tsx'
import { showErrorNotification } from '../../../../../../utils/notifications/index.ts'
import { ProductPickerColumnComponent } from '../../../-components/product-picker-column/index.tsx'
import './styles.css'
import type { MenuProductsPageProps } from './types.ts'

const block = 'menu_products_page'

/** Tela inteira (não modal): um cardápio pode ter muitos produtos. */
const MenuProductsPage = (_props: MenuProductsPageProps): JSX.Element => {
	const { menuId } = Route.useParams()
	const queryClient = useQueryClient()

	const menu = useQuery({ queryKey: queryKeys.menu(menuId), queryFn: () => menusApi.get(menuId) })
	const products = useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })
	const categories = useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list })

	const onSaved = async (updated: Menu): Promise<void> => {
		queryClient.setQueryData(queryKeys.menu(menuId), updated)
		await queryClient.invalidateQueries({ queryKey: queryKeys.menus })
	}

	const addProducts = useMutation({
		mutationFn: (productIds: string[]) => menusApi.addProducts(menuId, productIds),
		onSuccess: onSaved,
		onError: showErrorNotification,
	})

	const removeProducts = useMutation({
		mutationFn: (productIds: string[]) => menusApi.removeProducts(menuId, productIds),
		onSuccess: onSaved,
		onError: showErrorNotification,
	})

	const allProducts = products.data ?? []
	const menuProductIds = menu.data?.productIds ?? []
	const added = allProducts.filter((product) => menuProductIds.includes(product.id))
	const available = allProducts.filter((product) => !menuProductIds.includes(product.id))
	const busy = addProducts.isPending || removeProducts.isPending

	return (
		<div className={block}>
			<Anchor
				className={`${block}__back`}
				size="sm"
				renderRoot={(props) => <Link to="/painel/cardapios" {...props} />}
			>
				Voltar para cardápios
			</Anchor>

			<PageHeaderComponent
				title={menu.data ? `Produtos de ${menu.data.name}` : 'Produtos do cardápio'}
				description={
					menu.data?.active
						? 'Este é o cardápio ativo: as mudanças aparecem na loja na hora.'
						: 'Cardápio inativo: monte com calma e ative quando quiser.'
				}
				actions={
					allProducts.length === 0 && (
						<Button variant="default" renderRoot={(props) => <Link to="/painel/produtos" {...props} />}>
							Cadastrar produtos
						</Button>
					)
				}
			/>

			<QueryStateComponent
				isLoading={menu.isLoading || products.isLoading}
				error={menu.error ?? products.error}
				isEmpty={allProducts.length === 0}
				emptyTitle="Nenhum produto cadastrado"
				emptyDescription="Cadastre produtos primeiro; depois eles aparecem aqui para entrar no cardápio."
				skeletonRows={2}
				skeletonHeight={240}
				onRetry={() => void menu.refetch()}
			>
				<div className={`${block}__columns`}>
					<ProductPickerColumnComponent
						title="No cardápio"
						description="O que o cliente vê enquanto este cardápio estiver ativo."
						products={added}
						categories={categories.data ?? []}
						actionLabel="Tirar"
						bulkActionLabel="Tirar selecionados"
						emptyText="Nenhum produto ainda. Adicione pela lista ao lado."
						busy={busy}
						tone="added"
						onAction={(productIds) => removeProducts.mutate(productIds)}
					/>
					<ProductPickerColumnComponent
						title="Disponíveis"
						description="Produtos cadastrados que ainda não estão neste cardápio."
						products={available}
						categories={categories.data ?? []}
						actionLabel="Adicionar"
						bulkActionLabel="Adicionar selecionados"
						emptyText="Todos os produtos já estão no cardápio."
						busy={busy}
						tone="available"
						onAction={(productIds) => addProducts.mutate(productIds)}
					/>
				</div>
			</QueryStateComponent>
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/cardapios/$menuId/produtos/')({ component: MenuProductsPage })
