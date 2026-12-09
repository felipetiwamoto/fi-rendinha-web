import type { ReactNode } from 'react'

export type NoticeComponentProps = {
	tone?: 'default' | 'success' | 'warning' | 'danger'
	children: ReactNode
}
