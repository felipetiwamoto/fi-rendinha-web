import { Button } from '@mantine/core'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { productsApi, tagsApi } from '../../../../api/catalog/index.ts'
import type { Tag } from '../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { TagCreateFormComponent } from '../-components/tag-create-form/index.tsx'
import { TagEditFormComponent } from '../-components/tag-edit-form/index.tsx'
import { TagRemoveConfirmComponent } from '../-components/tag-remove-confirm/index.tsx'
import { NamedItemTableComponent } from '../-components/named-item-table/index.tsx'
import type { TagsPageProps } from './types.ts'

const block = 'tags_page'

const TagsPage = (_props: TagsPageProps): JSX.Element => {
	const [isCreating, setIsCreating] = useState<boolean>(false)
	const [editing, setEditing] = useState<Tag | null>(null)
	const [removing, setRemoving] = useState<Tag | null>(null)

	const tags = useQuery({ queryKey: queryKeys.tags, queryFn: tagsApi.list })
	const products = useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })

	const items = tags.data ?? []
	const existingNames = items.map((tag) => tag.name.toLowerCase())

	const countProducts = (tagId: string): number => {
		return (products.data ?? []).filter((product) => product.tagIds.includes(tagId)).length
	}

	const findTag = (tagId: string): Tag | null => {
		return items.find((tag) => tag.id === tagId) ?? null
	}

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Tags"
				description="Informações que aparecem junto do produto, como alergênicos. Depois viram filtros."
				actions={<Button onClick={() => setIsCreating(true)}>Nova tag</Button>}
			/>

			<QueryStateComponent
				isLoading={tags.isLoading}
				error={tags.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhuma tag ainda"
				emptyDescription="Crie tags como Glúten, Lactose ou Vegano para avisar o cliente."
				emptyAction={<Button onClick={() => setIsCreating(true)}>Criar a primeira tag</Button>}
				onRetry={() => void tags.refetch()}
			>
				<NamedItemTableComponent
					nameHeader="Tag"
					items={items.map((tag) => ({ ...tag, productCount: countProducts(tag.id) }))}
					onEdit={(tagId) => setEditing(findTag(tagId))}
					onRemove={(tagId) => setRemoving(findTag(tagId))}
				/>
			</QueryStateComponent>

			<TagCreateFormComponent
				opened={isCreating}
				existingNames={existingNames}
				onClose={() => setIsCreating(false)}
			/>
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
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/tags/')({ component: TagsPage })
