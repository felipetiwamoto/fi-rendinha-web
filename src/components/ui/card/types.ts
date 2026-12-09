import type { HTMLAttributes, ReactNode } from 'react'

export type CardComponentProps = HTMLAttributes<HTMLElement> & {
	as?: 'section' | 'article' | 'aside' | 'div' | 'form'
	/** "none" para listas que encostam na borda; "md" (24px) e "lg" (28px) para formulários. */
	padding?: 'none' | 'sm' | 'md' | 'lg'
	/** "success" destaca o que está ativo (borda verde); "muted" é o fundo da prévia. */
	tone?: 'default' | 'success' | 'muted'
	children: ReactNode
}

export type CardHeaderComponentProps = {
	title: ReactNode
	description?: ReactNode
	aside?: ReactNode
	/** "sm" para cartões laterais. */
	size?: 'sm' | 'md'
}

export type CardFooterComponentProps = {
	children: ReactNode
}

export type CardRowComponentProps = {
	className?: string
	children: ReactNode
}
