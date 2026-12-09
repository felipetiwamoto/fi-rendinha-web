import { Button } from '@mantine/core'
import type { JSX } from 'react'
import { QuantityStepperComponent } from '../../../../../components/ui/quantity-stepper/index.tsx'
import { TagComponent } from '../../../../../components/ui/tag/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { MAX_QUANTITY } from '../../../../../stores/cart/index.ts'
import './styles.css'
import type { ProductCardComponentProps } from './types.ts'

const block = 'product_card_component'

/** Um produto do cardápio: o que é, quanto custa e quantos já estão no carrinho. */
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

	return (
		<article className={`${block} ${quantity > 0 ? `${block}--in_cart` : ''}`}>
			<div className={`${block}__content`}>
				<h3 className={`${block}__title`}>{product.name}</h3>
				{product.description && <p className={`${block}__description`}>{product.description}</p>}
				{productTags.length > 0 && (
					<ul className={`${block}__tags`} aria-label="Tags">
						{productTags.map((tag) => (
							<li key={tag.id}>
								<TagComponent label={tag.name} />
							</li>
						))}
					</ul>
				)}
			</div>
			<div className={`${block}__footer`}>
				<p className={`${block}__price`}>{formatMoney(product.priceCents)}</p>
				{quantity === 0 ? (
					<Button
						variant="light"
						disabled={disabled}
						onClick={onAdd}
						aria-label={`Adicionar ${product.name}`}
					>
						Adicionar
					</Button>
				) : (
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
