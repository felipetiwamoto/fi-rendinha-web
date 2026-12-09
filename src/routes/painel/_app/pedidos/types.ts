import type { OrdersTab } from './enums.ts'

export type OrdersPageProps = Record<string, never>

export type OrdersSearch = {
	page?: number
	aba?: OrdersTab
}
