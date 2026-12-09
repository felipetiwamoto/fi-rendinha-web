import type { ServiceSettings } from '../../../../../api/stores/types.ts'

export type ServiceSchedulePageProps = Record<string, never>

export type ServiceScheduleFormComponentProps = {
	initial: ServiceSettings
}

/** Os inícios de horário de um dia de exemplo, para a prévia. */
export type SlotPreview = {
	dayLabel: string
	starts: string[]
}
