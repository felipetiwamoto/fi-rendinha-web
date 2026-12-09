import { ActionIcon } from '@mantine/core'
import type { JSX } from 'react'
import { IconComponent } from '../../../../../components/ui/icon/index.tsx'
import { QuantityStepperComponent } from '../../../../../components/ui/quantity-stepper/index.tsx'
import { TagComponent } from '../../../../../components/ui/tag/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { MAX_QUANTITY } from '../../../../../stores/cart/index.ts'
import './styles.css'
import type { ProductCardComponentProps } from './types.ts'

const block = 'product_card_component'

/**
 * Um produto do cardápio, sem foto: nome, descrição, tags e preço à esquerda; o "+" redondo à direita,
 * que vira o contador de quantidade quando o produto já está no carrinho.
 */
export const ProductCardComponent = ({
	product,
	tags,
	quantity,
	disabled,
	onAdd,
	onChangeQuantity,
	onRemove,
}: ProductCardComponentProps): JSX.Element => {
	const productTags = tags.filter((tag) => product.tagIds.includes(tag.id))
	const isInCart = quantity > 0

	return (
		<article className={isInCart ? `${block} ${block}--in_cart` : block}>
			<div className={`${block}__content`}>
				<h3 className={`${block}__title`}>{product.name}</h3>
				{product.description && <p className={`${block}__description`}>{product.description}</p>}
				{productTags.length > 0 && (
					<ul className={`${block}__tags`} aria-label="Tags">
						{productTags.map((tag) => (
							<li key={tag.id} className={`${block}__tags_item`}>
								<TagComponent label={tag.name} />
							</li>
						))}
					</ul>
				)}
				<p className={`${block}__price`}>{formatMoney(product.priceCents)}</p>
			</div>
			<div className={`${block}__actions`}>
				{!isInCart && (
					<ActionIcon
						size={40}
						radius={999}
						disabled={disabled}
						onClick={onAdd}
						aria-label={`Adicionar ${product.name}`}
					>
						<IconComponent name="plus" />
					</ActionIcon>
				)}
				{isInCart && (
					<QuantityStepperComponent
						value={quantity}
						max={MAX_QUANTITY}
						itemName={product.name}
						onChange={onChangeQuantity}
						onRemove={onRemove}
					/>
				)}
			</div>
		</article>
	)
}
