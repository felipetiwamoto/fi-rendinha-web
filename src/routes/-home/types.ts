import type { IconName } from '../../components/ui/icon/types.ts'

export type HomePageProps = Record<string, never>

export type HomeBenefit = {
	icon: IconName
	title: string
	text: string
}

export type HomeStep = {
	title: string
	text: string
}

export type HomeIdentityItem = {
	title: string
	text: string
}

export type HomeQuestion = {
	question: string
	answer: string
}
