import type { ReactNode } from 'react'

export type QueryStateComponentProps = {
	isLoading: boolean
	error: Error | null
	isEmpty: boolean
	emptyTitle: string
	emptyDescription?: ReactNode
	emptyAction?: ReactNode
	skeletonRows?: number
	skeletonHeight?: number
	onRetry?: () => void
	children: ReactNode
}
