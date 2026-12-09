import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AccountType } from '../../api/auth/enums.ts'
import type { Session, SessionState } from './types.ts'

export const useSessionStore = create<SessionState>()(
	persist(
		(set) => ({
			sessions: { store: null, customer: null },
			start: (accountType, { accessToken, refreshToken, expiresIn }) =>
				set((state) => ({
					sessions: {
						...state.sessions,
						[accountType]: { accessToken, refreshToken, expiresAt: Date.now() + expiresIn * 1000 },
					},
				})),
			clear: (accountType) => set((state) => ({ sessions: { ...state.sessions, [accountType]: null } })),
		}),
		{ name: 'rendinha-session' },
	),
)

export const getSession = (accountType: AccountType): Session | null => {
	return useSessionStore.getState().sessions[accountType]
}

/**
 * Usado fora do React (guards das rotas). Com o accessToken vencido ainda dá para renovar pelo refreshToken,
 * então basta existir sessão; quem invalida de vez é a API respondendo 401 no refresh.
 */
export const hasSession = (accountType: AccountType): boolean => {
	return getSession(accountType) !== null
}
