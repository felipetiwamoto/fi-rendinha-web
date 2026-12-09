import type { OpeningHours } from '../../../../api/stores/types.ts'

export type OpeningHoursPageProps = Record<string, never>

export type OpeningHoursFormComponentProps = {
	initial: OpeningHours
	timezone: string
}
