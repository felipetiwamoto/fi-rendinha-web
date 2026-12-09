import { Button, Table } from '@mantine/core'
import type { JSX } from 'react'
import './styles.css'
import type { NamedItemTableComponentProps } from './types.ts'

const block = 'named_item_table_component'

const formatProductCount = (count: number): string => {
	if (count === 0) return 'Nenhum produto'
	return count === 1 ? '1 produto' : `${count} produtos`
}

/** Lista das páginas de categorias e tags: nome, quantos produtos usam e as ações. */
export const NamedItemTableComponent = ({
	items,
	nameHeader,
	onEdit,
	onRemove,
}: NamedItemTableComponentProps): JSX.Element => {
	return (
		<Table.ScrollContainer className={block} minWidth={480}>
			<Table highlightOnHover>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>{nameHeader}</Table.Th>
						<Table.Th>Uso</Table.Th>
						<Table.Th>
							<span className="visually-hidden">Ações</span>
						</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{items.map((item) => (
						<Table.Tr key={item.id}>
							<Table.Td className={`${block}__name`}>{item.name}</Table.Td>
							<Table.Td className={`${block}__count`}>{formatProductCount(item.productCount)}</Table.Td>
							<Table.Td className={`${block}__actions`}>
								<Button variant="default" size="sm" onClick={() => onEdit(item.id)}>
									Editar
								</Button>
								<Button variant="subtle" color="red" size="sm" onClick={() => onRemove(item.id)}>
									Remover
								</Button>
							</Table.Td>
						</Table.Tr>
					))}
				</Table.Tbody>
			</Table>
		</Table.ScrollContainer>
	)
}
