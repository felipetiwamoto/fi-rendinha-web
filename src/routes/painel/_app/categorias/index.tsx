import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { categoriesApi, productsApi } from '../../../../api/catalog/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import type { Category } from '../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { CatalogListLayoutComponent } from '../-components/catalog-list-layout/index.tsx'
import { CategoryEditFormComponent } from '../-components/category-edit-form/index.tsx'
import { CategoryRemoveConfirmComponent } from '../-components/category-remove-confirm/index.tsx'
import { NamedItemCreateCardComponent } from '../-components/named-item-create-card/index.tsx'
import { NamedItemTableComponent } from '../-components/named-item-table/index.tsx'
import type { CategoriesPageProps } from './types.ts'

const CategoriesPage = (_props: CategoriesPageProps): JSX.Element => {
	const [editing, setEditing] = useState<Category | null>(null)
	const [removing, setRemoving] = useState<Category | null>(null)

	const categories = useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list })
	const products = useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })

	const queryClient = useQueryClient()

	const items = categories.data ?? []
	const existingNames = items.map((category) => category.name.toLowerCase())

	const countProducts = (categoryId: string): number => {
		return (products.data ?? []).filter((product) => product.categoryIds.includes(categoryId)).length
	}

	const create = async (name: string): Promise<void> => {
		await categoriesApi.create({ name })
		await queryClient.invalidateQueries({ queryKey: queryKeys.categories })
		showSuccessNotification('Categoria criada.')
	}

	const findCategory = (categoryId: string): Category | null => {
		return items.find((category) => category.id === categoryId) ?? null
	}

	return (
		<>
			<PageHeaderComponent
				title="Categorias"
				description="Cada categoria é uma seção da página da loja. Um produto pode estar em várias."
			/>

			<CatalogListLayoutComponent
				aside={
					<NamedItemCreateCardComponent
						title="Nova categoria"
						description="Vira uma seção na página da loja."
						noun="categoria"
						placeholder="Ex.: Sobremesas"
						existingNames={existingNames}
						onCreate={create}
					/>
				}
			>
				<QueryStateComponent
					isLoading={categories.isLoading}
					error={categories.error}
					isEmpty={items.length === 0}
					emptyTitle="Nenhuma categoria ainda"
					emptyDescription="Ainda não há categorias. Crie a primeira no cartão ao lado: Doces, Salgados, Bebidas."
					onRetry={() => void categories.refetch()}
				>
					<CardComponent padding="none">
						<NamedItemTableComponent
							nameHeader="Categoria"
							items={items.map((category) => ({ ...category, productCount: countProducts(category.id) }))}
							onEdit={(categoryId) => setEditing(findCategory(categoryId))}
							onRemove={(categoryId) => setRemoving(findCategory(categoryId))}
						/>
					</CardComponent>
				</QueryStateComponent>
			</CatalogListLayoutComponent>

			<CategoryEditFormComponent
				key={editing?.id}
				category={editing}
				existingNames={existingNames}
				onClose={() => setEditing(null)}
			/>
			<CategoryRemoveConfirmComponent
				category={removing}
				productCount={removing ? countProducts(removing.id) : 0}
				onClose={() => setRemoving(null)}
			/>
		</>
	)
}

export const Route = createFileRoute('/painel/_app/categorias/')({ component: CategoriesPage })
