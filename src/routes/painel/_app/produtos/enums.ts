export const ProductStatusFilter = {
	ALL: 'all',
	ACTIVE: 'active',
	INACTIVE: 'inactive',
} as const

export type ProductStatusFilter = (typeof ProductStatusFilter)[keyof typeof ProductStatusFilter]
