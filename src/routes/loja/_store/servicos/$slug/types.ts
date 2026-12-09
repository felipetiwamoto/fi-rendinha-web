import type { Service } from '../../../../../api/services/types.ts'

export type BookingPageProps = Record<string, never>

/** Serviço e dia ficam na URL: o link sobrevive ao login e pode ser enviado para alguém. */
export type BookingSearch = {
	servico?: string
	/** "YYYY-MM-DD" no fuso da loja. */
	dia?: string
}

export type BookingConfirmComponentProps = {
	slug: string
	service: Service
	date: string
	startTime: string
}
