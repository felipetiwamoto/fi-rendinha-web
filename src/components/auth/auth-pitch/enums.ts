export const AuthPitchVariant = {
	/** Entrar e recuperar senha: quem já tem loja. */
	RETURNING: 'returning',
	/** Cadastro: os três passos até o link no ar. */
	SIGNUP: 'signup',
} as const

export type AuthPitchVariant = (typeof AuthPitchVariant)[keyof typeof AuthPitchVariant]
