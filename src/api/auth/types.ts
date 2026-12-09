import type { HttpRequestOptions } from '../http/types.ts'
import type { TokenContext } from './enums.ts'

export type TwoFactorInitBody = {
	email: string
	tokenContext: TokenContext
}

export type TwoFactorInitResponse = {
	expiresAt: string
}

export type TwoFactorVerifyBody = {
	email: string
	tokenContext: TokenContext
	token: string
}

export type RegisterBody = {
	email: string
	name: string
	password: string
	/** Só com o 2FA ligado no projeto. */
	token?: string
}

export type RegisterResponse = {
	id: string
	name: string
	email: string
	createdAt: string
}

export type LoginBody = {
	email: string
	password: string
	/** Só com o 2FA ligado no projeto. */
	token?: string
}

export type TokenPair = {
	accessToken: string
	refreshToken: string
	/** Segundos até o accessToken expirar. */
	expiresIn: number
}

export type ForgotPasswordBody = {
	email: string
	token: string
	newPassword: string
}

export type AuthAccount = {
	id: string
	name: string
	email: string
	emailValitedAt: string | null
	createdAt: string
}

export type SuccessResponse = {
	success: true
}

export type AuthApi = {
	twoFactorInit: (body: TwoFactorInitBody) => Promise<TwoFactorInitResponse>
	twoFactorVerify: (body: TwoFactorVerifyBody) => Promise<SuccessResponse>
	register: (body: RegisterBody) => Promise<RegisterResponse>
	login: (body: LoginBody) => Promise<TokenPair>
	forgotPassword: (body: ForgotPasswordBody) => Promise<SuccessResponse>
	me: () => Promise<AuthAccount>
	logout: () => Promise<void>
	/** Chamada à fi-rendinha-api com o token desta conta (renova se vencer). */
	apiRequest: <T>(path: string, options?: HttpRequestOptions) => Promise<T>
}
