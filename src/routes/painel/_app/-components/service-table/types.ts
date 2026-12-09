import type { Service } from '../../../../../api/services/types.ts'

export type ServiceTableComponentProps = {
	services: Service[]
	onEdit: (service: Service) => void
	onRemove: (service: Service) => void
}
