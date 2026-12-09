import type { WeeklySchedule } from '../../../../../domain/opening-hours/types.ts'

export type WeeklyScheduleEditorComponentProps = {
	value: WeeklySchedule
	onChange: (schedule: WeeklySchedule) => void
}
