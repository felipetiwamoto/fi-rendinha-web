import type { ReactNode } from 'react'

export type ConfirmDialogComponentProps = {
	opened: boolean
	title: string
	children: ReactNode
	confirmLabel: string
	loading?: boolean
	error?: string
	onConfirm: () => void
	onClose: () => void
}
