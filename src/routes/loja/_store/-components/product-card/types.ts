import type { Product, Tag } from '../../../../../api/catalog/types.ts'

export type ProductCardComponentProps = {
	product: Product
	tags: Tag[]
	/** Quantidade já no carrinho; 0 mostra o botão de adicionar. */
	quantity: number
	/** Loja fechada: dá para ver tudo, não dá para pôr no carrinho. */
	disabled: boolean
	onAdd: () => void
	onChangeQuantity: (quantity: number) => void
	onRemove: () => void
}
