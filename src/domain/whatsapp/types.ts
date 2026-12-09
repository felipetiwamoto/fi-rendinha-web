export type CustomerToStoreMessageData = {
	customerName: string
	orderNumber: number
}

export type StoreToCustomerMessageData = {
	customerName: string
	storeName: string
}
