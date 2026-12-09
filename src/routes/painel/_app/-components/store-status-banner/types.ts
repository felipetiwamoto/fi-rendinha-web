import type { OpeningMode } from '../../../../../domain/opening-hours/enums.ts'

export type StoreStatusBannerComponentProps = {
	mode: OpeningMode
	isOpen: boolean
	/** "07:00 às 20:00" ou "Fechado". */
	todayHours: string
}
