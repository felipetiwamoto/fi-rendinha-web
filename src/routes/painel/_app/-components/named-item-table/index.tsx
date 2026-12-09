import { Button, Group } from '@mantine/core'
import type { JSX } from 'react'
import './styles.css'
import type { NamedItemTableComponentProps } from './types.ts'

const block = 'named_item_table_component'

/** Tabela das páginas de categorias e tags: nome, quantos produtos usam e as ações. */
export const NamedItemTableComponent = ({
	items,
	nameHeader,
	onEdit,
	onRemove,
}: NamedItemTableComponentProps): JSX.Element => {
	return (
		<table className={block}>
			<thead>
				<tr>
					<th className={`${block}__head`}>{nameHeader}</th>
					<th className={`${block}__head ${block}__head--number`}>Produtos</th>
					<th className={`${block}__head`}>
						<span className="visually-hidden">Ações</span>
					</th>
				</tr>
			</thead>
			<tbody>
				{items.map((item) => (
					<tr key={item.id} className={`${block}__item`}>
						<td className={`${block}__name`}>{item.name}</td>
						<td className={`${block}__count num`}>{item.productCount}</td>
						<td className={`${block}__actions`}>
							<Group gap="xs" justify="flex-end" wrap="nowrap">
								<Button variant="default" size="xs" onClick={() => onEdit(item.id)}>
									Editar
								</Button>
								<Button variant="subtle" color="red" size="xs" onClick={() => onRemove(item.id)}>
									Remover
								</Button>
							</Group>
						</td>
					</tr>
				))}
			</tbody>
		</table>
	)
}
