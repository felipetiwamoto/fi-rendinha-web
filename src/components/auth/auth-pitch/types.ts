import type { AuthPitchVariant } from './enums.ts'

export type AuthPitchComponentProps = {
	variant: AuthPitchVariant
}

export type AuthPitchStep = {
	title: string
	text: string
}
