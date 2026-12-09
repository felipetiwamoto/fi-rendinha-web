export const AuthStep = {
	FORM: 'FORM',
	NEW_PASSWORD: 'NEW_PASSWORD',
	CODE: 'CODE',
} as const

export type AuthStep = (typeof AuthStep)[keyof typeof AuthStep]
