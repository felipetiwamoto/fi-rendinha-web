import { Button, Switch, Table } from '@mantine/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react'
import { productsApi } from '../../../../../api/catalog/index.ts'
import type { Category, Product } from '../../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { TagComponent } from '../../../../../components/ui/tag/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { showErrorNotification } from '../../../../../utils/notifications/index.ts'
import './styles.css'
import type { ProductTableComponentProps } from './types.ts'

const block = 'product_table_component'

const getNames = (ids: string[], items: Category[]): string[] => {
	return items.filter((item) => ids.includes(item.id)).map((item) => item.name)
}

/** Produtos em linhas, com o interruptor de ativo à mão: tirar um item do ar não precisa abrir o formulário. */
export const ProductTableComponent = ({
	products,
	categories,
	tags,
	onEdit,
	onRemove,
}: ProductTableComponentProps): JSX.Element => {
	const queryClient = useQueryClient()

	const toggle = useMutation({
		mutationFn: (product: Product) => {
			const { id, ...input } = product
			return productsApi.update(id, { ...input, active: !product.active })
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products }),
		onError: (error) => showErrorNotification(error),
	})

	return (
		<Table.ScrollContainer className={block} minWidth={760}>
			<Table highlightOnHover>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Produto</Table.Th>
						<Table.Th>Categorias</Table.Th>
						<Table.Th>Tags</Table.Th>
						<Table.Th className={`${block}__head--number`}>Preço</Table.Th>
						<Table.Th>Situação</Table.Th>
						<Table.Th>
							<span className="visually-hidden">Ações</span>
						</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{products.map((product) => {
						const isToggling = toggle.isPending && toggle.variables.id === product.id
						const active = isToggling ? !product.active : product.active

						return (
							<Table.Tr key={product.id} className={active ? undefined : `${block}__item--inactive`}>
								<Table.Td>
									<span className={`${block}__name`}>{product.name}</span>
									{product.description && (
										<span className={`${block}__description`}>{product.description}</span>
									)}
								</Table.Td>
								<Table.Td className={`${block}__text`}>
									{getNames(product.categoryIds, categories).join(', ')}
								</Table.Td>
								<Table.Td>
									<div className={`${block}__tags`}>
										{getNames(product.tagIds, tags).map((name) => (
											<TagComponent key={name} label={name} />
										))}
									</div>
								</Table.Td>
								<Table.Td className={`${block}__price`}>{formatMoney(product.priceCents)}</Table.Td>
								<Table.Td>
									<Switch
										aria-label={`${product.name} ativo na página`}
										checked={active}
										disabled={isToggling}
										onChange={() => toggle.mutate(product)}
									/>
								</Table.Td>
								<Table.Td className={`${block}__actions`}>
									<Button variant="default" size="sm" onClick={() => onEdit(product)}>
										Editar
									</Button>
									<Button variant="subtle" color="red" size="sm" onClick={() => onRemove(product)}>
										Remover
									</Button>
								</Table.Td>
							</Table.Tr>
						)
					})}
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	)
}
