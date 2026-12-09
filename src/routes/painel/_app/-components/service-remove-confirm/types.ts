import type { Service } from '../../../../../api/services/types.ts'

export type ServiceRemoveConfirmComponentProps = {
	service: Service | null
	onClose: () => void
}
