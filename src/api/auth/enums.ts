/** Lojas e clientes são contas separadas, cada tipo num projeto próprio da SN Auth. */
export const AccountType = {
	STORE: 'store',
	CUSTOMER: 'customer',
} as const

export type AccountType = (typeof AccountType)[keyof typeof AccountType]

export const TokenContext = {
	REGISTER: 'REGISTER',
	LOGIN: 'LOGIN',
	FORGOT_PASSWORD: 'FORGOT_PASSWORD',
} as const

export type TokenContext = (typeof TokenContext)[keyof typeof TokenContext]
