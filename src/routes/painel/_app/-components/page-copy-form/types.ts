import type { StorePageCopy, StoreProfile } from '../../../../../api/stores/types.ts'

export type PageCopyFormComponentProps = {
	initial: StorePageCopy
	/** Endereço público da página, para mostrar onde o texto aparece. */
	publicPath: string
	onSave: (copy: StorePageCopy) => Promise<StoreProfile>
}
