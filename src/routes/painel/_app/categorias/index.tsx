import { Button } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { categoriesApi, productsApi } from '../../../../api/catalog/index.ts'
import type { Category } from '../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { CategoryCreateFormComponent } from '../-components/category-create-form/index.tsx'
import { CategoryEditFormComponent } from '../-components/category-edit-form/index.tsx'
import { CategoryRemoveConfirmComponent } from '../-components/category-remove-confirm/index.tsx'
import { NamedItemTableComponent } from '../-components/named-item-table/index.tsx'
import type { CategoriesPageProps } from './types.ts'

const block = 'categories_page'

const CategoriesPage = (_props: CategoriesPageProps): JSX.Element => {
	const [isCreating, setIsCreating] = useState<boolean>(false)
	const [editing, setEditing] = useState<Category | null>(null)
	const [removing, setRemoving] = useState<Category | null>(null)

	const categories = useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list })
	const products = useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })

	const items = categories.data ?? []
	const existingNames = items.map((category) => category.name.toLowerCase())

	const countProducts = (categoryId: string): number => {
		return (products.data ?? []).filter((product) => product.categoryIds.includes(categoryId)).length
	}

	const findCategory = (categoryId: string): Category | null => {
		return items.find((category) => category.id === categoryId) ?? null
	}

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Categorias"
				description="Cada categoria é uma seção da página da loja. Um produto pode estar em várias."
				actions={<Button onClick={() => setIsCreating(true)}>Nova categoria</Button>}
			/>

			<QueryStateComponent
				isLoading={categories.isLoading}
				error={categories.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhuma categoria ainda"
				emptyDescription="Crie seções como Doces, Salgados e Bebidas para organizar o cardápio."
				emptyAction={<Button onClick={() => setIsCreating(true)}>Criar a primeira categoria</Button>}
				onRetry={() => void categories.refetch()}
			>
				<NamedItemTableComponent
					nameHeader="Categoria"
					items={items.map((category) => ({ ...category, productCount: countProducts(category.id) }))}
					onEdit={(categoryId) => setEditing(findCategory(categoryId))}
					onRemove={(categoryId) => setRemoving(findCategory(categoryId))}
				/>
			</QueryStateComponent>

			<CategoryCreateFormComponent
				opened={isCreating}
				existingNames={existingNames}
				onClose={() => setIsCreating(false)}
			/>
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
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/categorias/')({ component: CategoriesPage })
