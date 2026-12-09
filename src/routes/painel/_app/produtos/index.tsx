import { Button, Pagination, SegmentedControl, TextInput } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { categoriesApi, productsApi, tagsApi } from '../../../../api/catalog/index.ts'
import type { Product } from '../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { IconComponent } from '../../../../components/ui/icon/index.tsx'
import { ProductCreateFormComponent } from '../-components/product-create-form/index.tsx'
import { ProductEditFormComponent } from '../-components/product-edit-form/index.tsx'
import { ProductRemoveConfirmComponent } from '../-components/product-remove-confirm/index.tsx'
import { ProductTableComponent } from '../-components/product-table/index.tsx'
import { ProductStatusFilter } from './enums.ts'
import './styles.css'
import type { ProductsPageProps, ProductsSearch } from './types.ts'

const block = 'products_page'
const PAGE_SIZE = 20

const STATUS_OPTIONS = [
	{ value: ProductStatusFilter.ALL, label: 'Todos' },
	{ value: ProductStatusFilter.ACTIVE, label: 'Ativos' },
	{ value: ProductStatusFilter.INACTIVE, label: 'Inativos' },
]

const matchesStatus = (product: Product, status: ProductStatusFilter): boolean => {
	if (status === ProductStatusFilter.ACTIVE) return product.active
	if (status === ProductStatusFilter.INACTIVE) return !product.active
	return true
}

const normalize = (value: string): string => {
	return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

const ProductsPage = (_props: ProductsPageProps): JSX.Element => {
	const [isCreating, setIsCreating] = useState<boolean>(false)
	const [editing, setEditing] = useState<Product | null>(null)
	const [removing, setRemoving] = useState<Product | null>(null)
	const { q = '', status = ProductStatusFilter.ALL, page = 1 } = Route.useSearch()
	const navigate = Route.useNavigate()

	const products = useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })
	const categories = useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list })
	const tags = useQuery({ queryKey: queryKeys.tags, queryFn: tagsApi.list })

	const allProducts = products.data ?? []
	const categoryList = categories.data ?? []
	const tagList = tags.data ?? []

	const filtered = allProducts
		.filter((product) => matchesStatus(product, status))
		.filter((product) => normalize(product.name).includes(normalize(q)))
	const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
	const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

	const updateSearch = (next: ProductsSearch): void => {
		void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true })
	}

	return (
		<>
			<PageHeaderComponent
				title="Produtos"
				description="Tudo o que a loja vende. Para aparecer na página pública, o produto precisa estar ativo e no cardápio ativo."
				actions={
					<Button leftSection={<IconComponent name="plus" size={16} />} onClick={() => setIsCreating(true)}>
						Novo produto
					</Button>
				}
			/>

			<div className={`${block}__filters`}>
				<TextInput
					className={`${block}__search`}
					placeholder="Buscar pelo nome"
					leftSection={<IconComponent name="search" size={16} />}
					aria-label="Buscar produto pelo nome"
					value={q}
					onChange={(event) => updateSearch({ q: event.currentTarget.value || undefined, page: undefined })}
				/>
				<SegmentedControl
					data={STATUS_OPTIONS}
					value={status}
					onChange={(value) => updateSearch({ status: value as ProductStatusFilter, page: undefined })}
				/>
			</div>

			<QueryStateComponent
				isLoading={products.isLoading}
				error={products.error}
				isEmpty={visible.length === 0}
				emptyTitle={allProducts.length === 0 ? 'Nenhum produto ainda' : 'Nenhum produto encontrado'}
				emptyDescription={
					allProducts.length === 0
						? 'Cadastre o que você vende: nome, descrição, preço e as categorias onde ele aparece.'
						: 'Tente outro nome ou mude o filtro de situação.'
				}
				emptyAction={
					allProducts.length === 0 && (
						<Button onClick={() => setIsCreating(true)}>Cadastrar o primeiro produto</Button>
					)
				}
				onRetry={() => void products.refetch()}
			>
				<CardComponent padding="none">
					<ProductTableComponent
						products={visible}
						categories={categoryList}
						tags={tagList}
						onEdit={setEditing}
						onRemove={setRemoving}
					/>
				</CardComponent>

				{totalPages > 1 && (
					<Pagination
						className={`${block}__pagination`}
						total={totalPages}
						value={page}
						onChange={(nextPage) => updateSearch({ page: nextPage })}
					/>
				)}
			</QueryStateComponent>

			<ProductCreateFormComponent
				opened={isCreating}
				categories={categoryList}
				tags={tagList}
				onClose={() => setIsCreating(false)}
			/>
			<ProductEditFormComponent
				key={editing?.id}
				product={editing}
				categories={categoryList}
				tags={tagList}
				onClose={() => setEditing(null)}
			/>
			<ProductRemoveConfirmComponent product={removing} onClose={() => setRemoving(null)} />
		</>
	)
}

export const Route = createFileRoute('/painel/_app/produtos/')({
	validateSearch: (search: Record<string, unknown>): ProductsSearch => ({
		q: typeof search.q === 'string' ? search.q : undefined,
		status: Object.values(ProductStatusFilter).includes(search.status as ProductStatusFilter)
			? (search.status as ProductStatusFilter)
			: undefined,
		page: Number(search.page) > 1 ? Number(search.page) : undefined,
	}),
	component: ProductsPage,
})
