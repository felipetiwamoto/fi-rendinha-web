import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { productsApi, tagsApi } from '../../../../api/catalog/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import type { Tag } from '../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { CatalogListLayoutComponent } from '../-components/catalog-list-layout/index.tsx'
import { TagEditFormComponent } from '../-components/tag-edit-form/index.tsx'
import { TagRemoveConfirmComponent } from '../-components/tag-remove-confirm/index.tsx'
import { NamedItemCreateCardComponent } from '../-components/named-item-create-card/index.tsx'
import { NamedItemTableComponent } from '../-components/named-item-table/index.tsx'
import type { TagsPageProps } from './types.ts'

const TagsPage = (_props: TagsPageProps): JSX.Element => {
	const [editing, setEditing] = useState<Tag | null>(null)
	const [removing, setRemoving] = useState<Tag | null>(null)

	const tags = useQuery({ queryKey: queryKeys.tags, queryFn: tagsApi.list })
	const products = useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })

	const queryClient = useQueryClient()

	const items = tags.data ?? []
	const existingNames = items.map((tag) => tag.name.toLowerCase())

	const countProducts = (tagId: string): number => {
		return (products.data ?? []).filter((product) => product.tagIds.includes(tagId)).length
	}

	const create = async (name: string): Promise<void> => {
		await tagsApi.create({ name })
		await queryClient.invalidateQueries({ queryKey: queryKeys.tags })
		showSuccessNotification('Tag criada.')
	}

	const findTag = (tagId: string): Tag | null => {
		return items.find((tag) => tag.id === tagId) ?? null
	}

	return (
		<>
			<PageHeaderComponent
				title="Tags"
				description="Informações que aparecem junto do produto, como alergênicos. Depois viram filtros."
			/>

			<CatalogListLayoutComponent
				aside={
					<NamedItemCreateCardComponent
						title="Nova tag"
						description="Aparece junto do produto e vira filtro na página."
						noun="tag"
						placeholder="Ex.: Sem glúten"
						existingNames={existingNames}
						onCreate={create}
					/>
				}
			>
				<QueryStateComponent
					isLoading={tags.isLoading}
					error={tags.error}
					isEmpty={items.length === 0}
					emptyTitle="Nenhuma tag ainda"
					emptyDescription="Ainda não há tags. Crie a primeira no cartão ao lado: Vegano, Sem glúten, Picante."
					onRetry={() => void tags.refetch()}
				>
					<CardComponent padding="none">
						<NamedItemTableComponent
							nameHeader="Tag"
							items={items.map((tag) => ({ ...tag, productCount: countProducts(tag.id) }))}
							onEdit={(tagId) => setEditing(findTag(tagId))}
							onRemove={(tagId) => setRemoving(findTag(tagId))}
						/>
					</CardComponent>
				</QueryStateComponent>
			</CatalogListLayoutComponent>

			<TagEditFormComponent
				key={editing?.id}
				tag={editing}
				existingNames={existingNames}
				onClose={() => setEditing(null)}
			/>
			<TagRemoveConfirmComponent
				tag={removing}
				productCount={removing ? countProducts(removing.id) : 0}
				onClose={() => setRemoving(null)}
			/>
		</>
	)
}

export const Route = createFileRoute('/painel/_app/tags/')({ component: TagsPage })
