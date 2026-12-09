import type { AppointmentAction } from '../../domain/appointment-status/enums.ts'
import { customerRequest, storeRequest } from '../auth/index.ts'
import { createStoreCrud } from '../catalog/index.ts'
import { publicRequest } from '../http/index.ts'
import type { Page } from '../orders/types.ts'
import type { Appointment, AppointmentRequestInput, AvailableDay, Service, ServiceInput } from './types.ts'

export const STORE_APPOINTMENTS_PAGE_SIZE = 20

export const servicesApi = createStoreCrud<Service, ServiceInput>('services')

export const publicServicesApi = {
	list: (storeSlug: string): Promise<Service[]> => publicRequest(`/stores/${storeSlug}/services`),
	/** Só os dias que têm pelo menos um horário livre. */
	getAvailableDays: (storeSlug: string, serviceId: string): Promise<AvailableDay[]> =>
		publicRequest(`/stores/${storeSlug}/services/${serviceId}/available-days`),
	/** A API trava a agenda do dia, confere a vaga de novo e só então grava. */
	request: (input: AppointmentRequestInput): Promise<Appointment> =>
		customerRequest('/me/appointments', { method: 'POST', body: input }),
}

export const storeAppointmentsApi = {
	list: (page: number): Promise<Page<Appointment>> => storeRequest('/my-store/appointments', { query: { page } }),
	act: (appointmentId: string, action: AppointmentAction): Promise<Appointment> =>
		storeRequest(`/my-store/appointments/${appointmentId}/actions`, { method: 'POST', body: { action } }),
}

export const customerAppointmentsApi = {
	list: (): Promise<Appointment[]> => customerRequest('/me/appointments'),
	get: (appointmentId: string): Promise<Appointment> => customerRequest(`/me/appointments/${appointmentId}`),
	cancel: (appointmentId: string): Promise<Appointment> =>
		customerRequest(`/me/appointments/${appointmentId}/cancel`, { method: 'POST' }),
}
