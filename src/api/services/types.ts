import type { AppointmentStatus } from '../../domain/appointment-status/enums.ts'
import type { OrderCustomer, StatusEvent } from '../orders/types.ts'

export type Service = {
	id: string
	name: string
	description: string
	priceCents: number
	durationMinutes: number
	active: boolean
}

export type ServiceInput = {
	name: string
	description: string
	priceCents: number
	durationMinutes: number
	active: boolean
}

/** Cópia do serviço no momento do pedido de horário. */
export type AppointmentService = {
	id: string
	name: string
	description: string
	priceCents: number
	durationMinutes: number
}

export type Appointment = {
	id: string
	number: number
	storeId: string
	storeName: string
	storeSlug: string
	storePhone: string
	customer: OrderCustomer
	service: AppointmentService
	/** "YYYY-MM-DD" no fuso da loja. */
	date: string
	/** "HH:MM" */
	startTime: string
	endTime: string
	status: AppointmentStatus
	createdAt: string
	history: StatusEvent<AppointmentStatus>[]
}

export type AppointmentRequestInput = {
	storeSlug: string
	serviceId: string
	date: string
	startTime: string
	customerPhone: string
}

export type AvailableDay = {
	date: string
	slots: string[]
}
