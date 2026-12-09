import type { LinkProps } from '@tanstack/react-router'

export type StoreMenuItem = {
	to: NonNullable<LinkProps['to']>
	label: string
}

export type StoreMenuGroup = {
	label: string
	/** Seção do módulo de serviços: some quando ele está desligado. */
	services?: boolean
	items: StoreMenuItem[]
}
