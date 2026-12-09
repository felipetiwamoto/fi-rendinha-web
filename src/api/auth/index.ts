import { getSession, useSessionStore } from '../../stores/session/index.ts'
import { API_URL, ApiError, request } from '../http/index.ts'
import type { HttpRequestOptions } from '../http/types.ts'
import { AccountType } from './enums.ts'
import type { AuthAccount, AuthApi, SuccessResponse, TokenPair } from './types.ts'

const AUTH_URL = import.meta.env.VITE_AUTH_URL ?? '/auth'

/** Renova um pouco antes de vencer, para a requisição não sair com um token que expira no caminho. */
const REFRESH_MARGIN_MS = 30_000

/** O projeto da SN Auth exige código por e-mail no login e no cadastro? */
export const isTwoFactorEnabled = import.meta.env.VITE_AUTH_TWO_FACTOR !== 'false'

const refreshInFlight: Record<AccountType, Promise<string> | null> = { store: null, customer: null }

const createAuthApi = (accountType: AccountType): AuthApi => {
	const baseUrl = `${AUTH_URL}/${accountType}`

	/** Várias chamadas ao mesmo tempo com token vencido compartilham um único refresh. */
	const refreshAccessToken = (): Promise<string> => {
		const pending = refreshInFlight[accountType]
		if (pending) return pending

		const refresh = async (): Promise<string> => {
			const session = getSession(accountType)
			if (!session) throw new ApiError(401, 'Unauthorized')

			try {
				const tokens = await request<TokenPair>(baseUrl, '/customers/refresh', {
					method: 'POST',
					body: { refreshToken: session.refreshToken },
				})
				useSessionStore.getState().start(accountType, tokens)
				return tokens.accessToken
			} catch (error) {
				if (error instanceof ApiError && error.status === 401) useSessionStore.getState().clear(accountType)
				throw error
			} finally {
				refreshInFlight[accountType] = null
			}
		}

		refreshInFlight[accountType] = refresh()
		return refreshInFlight[accountType]
	}

	const getAccessToken = async (): Promise<string> => {
		const session = getSession(accountType)
		if (!session) throw new ApiError(401, 'Unauthorized')
		if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return session.accessToken
		return refreshAccessToken()
	}

	/** Requisição autenticada: renova o token vencido e tenta de novo uma vez se a API responder 401. */
	const authorizedRequest = async <T>(
		targetUrl: string,
		path: string,
		options: HttpRequestOptions = {},
	): Promise<T> => {
		const accessToken = await getAccessToken()

		try {
			return await request<T>(targetUrl, path, { ...options, authorization: `Bearer ${accessToken}` })
		} catch (error) {
			if (!(error instanceof ApiError) || error.status !== 401) throw error
			const renewedToken = await refreshAccessToken()
			return request<T>(targetUrl, path, { ...options, authorization: `Bearer ${renewedToken}` })
		}
	}

	return {
		twoFactorInit: (body) => request(baseUrl, '/customers/2fa/init', { method: 'POST', body }),
		twoFactorVerify: (body) => request(baseUrl, '/customers/2fa/verify', { method: 'POST', body }),
		register: (body) => request(baseUrl, '/customers/register', { method: 'POST', body }),
		login: (body) => request(baseUrl, '/customers/login', { method: 'POST', body }),
		forgotPassword: (body) => request(baseUrl, '/customers/forgot-password', { method: 'POST', body }),
		me: () => authorizedRequest<AuthAccount>(baseUrl, '/customers/me'),
		apiRequest: (path, options) => authorizedRequest(API_URL, path, options),
		logout: async () => {
			const session = getSession(accountType)
			useSessionStore.getState().clear(accountType)
			if (!session) return

			// sair localmente não depende da API; se a chamada falhar, o refresh token expira sozinho
			await request<SuccessResponse>(baseUrl, '/customers/logout', {
				method: 'POST',
				body: { refreshToken: session.refreshToken },
			}).catch(() => undefined)
		},
	}
}

export const authApi: Record<AccountType, AuthApi> = {
	[AccountType.STORE]: createAuthApi(AccountType.STORE),
	[AccountType.CUSTOMER]: createAuthApi(AccountType.CUSTOMER),
}

/** Painel da loja: a fi-rendinha-api descobre a loja pelo token, nunca por um id vindo do navegador. */
export const storeRequest = authApi[AccountType.STORE].apiRequest

/** Área do cliente: só enxerga os próprios pedidos e agendamentos. */
export const customerRequest = authApi[AccountType.CUSTOMER].apiRequest
