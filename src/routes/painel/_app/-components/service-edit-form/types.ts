import type { Service } from '../../../../../api/services/types.ts'

export type ServiceEditFormComponentProps = {
	service: Service | null
	onClose: () => void
}
