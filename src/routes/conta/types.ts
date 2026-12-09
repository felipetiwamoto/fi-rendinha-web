import type { LinkProps } from '@tanstack/react-router'

export type CustomerLayoutProps = Record<string, never>

export type CustomerMenuItem = {
	to: NonNullable<LinkProps['to']>
	label: string
	/** Só aparece com o módulo de serviços ligado. */
	services?: boolean
}
