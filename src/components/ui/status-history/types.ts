export type StatusHistoryEvent = {
	label: string
	actorName: string
	createdAt: string
}

export type StatusHistoryComponentProps = {
	events: StatusHistoryEvent[]
}
