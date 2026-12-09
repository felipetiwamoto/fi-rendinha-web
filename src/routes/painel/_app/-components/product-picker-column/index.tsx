import { Button, Checkbox, TextInput } from '@mantine/core'
import { useState, type JSX } from 'react'
import { formatMoney } from '../../../../../domain/money/index.ts'
import './styles.css'
import type { ProductPickerColumnComponentProps } from './types.ts'

const block = 'product_picker_column_component'

const normalize = (value: string): string => {
	return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/**
 * Uma das duas colunas da tela de produtos do cardápio. Busca, seleção em lote e ação por linha,
 * para dar conta de centenas de produtos sem rolar a página inteira.
 */
export const ProductPickerColumnComponent = ({
	title,
	description,
	products,
	categories,
	actionLabel,
	bulkActionLabel,
	emptyText,
	busy,
	tone,
	onAction,
}: ProductPickerColumnComponentProps): JSX.Element => {
	const [search, setSearch] = useState<string>('')
	const [selectedIds, setSelectedIds] = useState<string[]>([])

	const filtered = products.filter((product) => normalize(product.name).includes(normalize(search)))
	const filteredIds = filtered.map((product) => product.id)
	const selectedVisible = selectedIds.filter((id) => filteredIds.includes(id))
	const allSelected = filtered.length > 0 && selectedVisible.length === filtered.length

	const getCategoryNames = (categoryIds: string[]): string => {
		return categories
			.filter((category) => categoryIds.includes(category.id))
			.map((category) => category.name)
			.join(', ')
	}

	const toggle = (productId: string): void => {
		setSelectedIds((current) =>
			current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId],
		)
	}

	const toggleAll = (): void => {
		setSelectedIds(allSelected ? [] : filteredIds)
	}

	const runAction = (productIds: string[]): void => {
		onAction(productIds)
		setSelectedIds((current) => current.filter((id) => !productIds.includes(id)))
	}

	return (
		<section className={`${block} ${block}--${tone}`} aria-label={title}>
			<header className={`${block}__header`}>
				<h2 className={`${block}__title`}>
					{title} <span className={`${block}__count num`}>{products.length}</span>
				</h2>
				<p className={`${block}__description`}>{description}</p>
				<TextInput
					placeholder="Buscar pelo nome"
					aria-label={`Buscar em ${title}`}
					value={search}
					onChange={(event) => setSearch(event.currentTarget.value)}
				/>
				<div className={`${block}__toolbar`}>
					<Checkbox
						label={
							selectedVisible.length > 0 ? `${selectedVisible.length} selecionados` : 'Selecionar todos'
						}
						checked={allSelected}
						indeterminate={selectedVisible.length > 0 && !allSelected}
						disabled={filtered.length === 0}
						onChange={toggleAll}
					/>
					<Button
						size="xs"
						variant={tone === 'available' ? 'filled' : 'default'}
						disabled={selectedVisible.length === 0}
						loading={busy}
						onClick={() => runAction(selectedVisible)}
					>
						{bulkActionLabel}
					</Button>
				</div>
			</header>

			<ul className={`${block}__list`}>
				{filtered.length === 0 && (
					<li className={`${block}__empty`}>{search ? 'Nada com esse nome.' : emptyText}</li>
				)}
				{filtered.map((product) => (
					<li key={product.id} className={`${block}__item`}>
						<Checkbox
							aria-label={`Selecionar ${product.name}`}
							checked={selectedIds.includes(product.id)}
							onChange={() => toggle(product.id)}
						/>
						<div className={`${block}__content`}>
							<p className={`${block}__name`}>
								{product.name}
								{!product.active && <span className={`${block}__inactive`}> inativo</span>}
							</p>
							<p className={`${block}__meta`}>
								<span className="num">{formatMoney(product.priceCents)}</span>
								<span>{getCategoryNames(product.categoryIds)}</span>
							</p>
						</div>
						<Button
							size="compact-sm"
							variant="subtle"
							color={tone === 'added' ? 'red' : undefined}
							disabled={busy}
							onClick={() => runAction([product.id])}
						>
							{actionLabel}
						</Button>
					</li>
				))}
			</ul>
		</section>
	)
}
