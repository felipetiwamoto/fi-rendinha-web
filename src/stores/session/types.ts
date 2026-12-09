import type { AccountType } from '../../api/auth/enums.ts'
import type { TokenPair } from '../../api/auth/types.ts'

export type Session = {
	accessToken: string
	refreshToken: string
	/** Timestamp (ms) em que o accessToken expira. */
	expiresAt: number
}

export type SessionState = {
	/** Uma sessão por tipo de conta: a mesma pessoa pode estar logada como loja e como cliente. */
	sessions: Record<AccountType, Session | null>
	start: (accountType: AccountType, tokens: TokenPair) => void
	clear: (accountType: AccountType) => void
}
