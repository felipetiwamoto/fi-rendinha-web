import type { Product } from '../../../../../api/catalog/types.ts'

export type ProductRemoveConfirmComponentProps = {
	/** null fecha o diálogo. */
	product: Product | null
	onClose: () => void
}
