import type { StoreProfile } from '../../../../api/stores/types.ts'

export type StoreLinkPageProps = Record<string, never>

export type StoreLinkFormComponentProps = {
	initial: StoreProfile
}

export type StorePageLink = {
	label: string
	url: string
}
