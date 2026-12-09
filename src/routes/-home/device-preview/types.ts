export type DevicePreviewItem = {
	name: string
	description: string
	priceCents: number
}

export type DevicePreviewComponentProps = {
	storeName: string
	items: DevicePreviewItem[]
}
