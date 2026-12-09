import type { AccountType } from '../../../api/auth/enums.ts'

export type LoginFlowComponentProps = {
	accountType: AccountType
	subtitle: string
	/** Chamado depois que a sessão foi iniciada. */
	onSuccess: () => void
}
