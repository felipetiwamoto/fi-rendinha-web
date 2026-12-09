import type { AccountType } from '../../../api/auth/enums.ts'

export type RegisterFlowComponentProps = {
	accountType: AccountType
	subtitle: string
	nameLabel: string
	/** Conta criada; o próximo passo é entrar. */
	onSuccess: () => void
}
