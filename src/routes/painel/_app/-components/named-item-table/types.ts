export type NamedItemRow = {
	id: string
	name: string
	productCount: number
}

export type NamedItemTableComponentProps = {
	items: NamedItemRow[]
	nameHeader: string
	onEdit: (id: string) => void
	onRemove: (id: string) => void
}
