import type { StoreProfile } from '../../../../api/stores/types.ts'

export type StoreProfilePageProps = Record<string, never>

export type StoreProfileFormComponentProps = {
	initial: StoreProfile
}

/** Campo numérico vazio vira '' no Mantine. */
export type CoordinateValue = number | ''
