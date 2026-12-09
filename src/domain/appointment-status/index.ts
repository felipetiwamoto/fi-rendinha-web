import { Viewer } from '../order-status/enums.ts'
import { getAvailableActions } from '../status-machine/index.ts'
import type { OrderActionPresentation } from '../order-status/types.ts'
import type { StatusPresentation, StatusTransitions } from '../status-machine/types.ts'
import { AppointmentAction, AppointmentStatus } from './enums.ts'

export const APPOINTMENT_TRANSITIONS: StatusTransitions<AppointmentAction, AppointmentStatus, Viewer> = {
	[AppointmentAction.ACCEPT]: {
		from: [AppointmentStatus.AWAITING_APPROVAL],
		to: AppointmentStatus.CONFIRMED,
		actor: Viewer.STORE,
	},
	[AppointmentAction.REFUSE]: {
		from: [AppointmentStatus.AWAITING_APPROVAL],
		to: AppointmentStatus.REFUSED,
		actor: Viewer.STORE,
	},
	[AppointmentAction.COMPLETE]: {
		from: [AppointmentStatus.CONFIRMED],
		to: AppointmentStatus.COMPLETED,
		actor: Viewer.STORE,
	},
	[AppointmentAction.MARK_NO_SHOW]: {
		from: [AppointmentStatus.CONFIRMED],
		to: AppointmentStatus.NO_SHOW,
		actor: Viewer.STORE,
	},
	[AppointmentAction.CANCEL_BY_STORE]: {
		from: [AppointmentStatus.CONFIRMED],
		to: AppointmentStatus.CANCELED_BY_STORE,
		actor: Viewer.STORE,
	},
	[AppointmentAction.CANCEL_BY_CUSTOMER]: {
		from: [AppointmentStatus.AWAITING_APPROVAL],
		to: AppointmentStatus.CANCELED_BY_CUSTOMER,
		actor: Viewer.CUSTOMER,
	},
}

const STATUS_TEXTS: Record<Viewer, Record<AppointmentStatus, StatusPresentation>> = {
	[Viewer.CUSTOMER]: {
		[AppointmentStatus.AWAITING_APPROVAL]: { label: 'Esperando a loja confirmar o horário', tone: 'waiting' },
		[AppointmentStatus.CONFIRMED]: { label: 'Horário confirmado. Até lá!', tone: 'ready' },
		[AppointmentStatus.REFUSED]: { label: 'A loja não pôde atender neste horário', tone: 'stopped' },
		[AppointmentStatus.CANCELED_BY_CUSTOMER]: { label: 'Você cancelou este agendamento', tone: 'stopped' },
		[AppointmentStatus.CANCELED_BY_STORE]: { label: 'A loja cancelou este agendamento', tone: 'stopped' },
		[AppointmentStatus.COMPLETED]: { label: 'Atendimento concluído. Obrigado!', tone: 'done' },
		[AppointmentStatus.NO_SHOW]: { label: 'Marcado como não compareceu', tone: 'stopped' },
	},
	[Viewer.STORE]: {
		[AppointmentStatus.AWAITING_APPROVAL]: { label: 'Novo pedido de horário: aceite ou recuse', tone: 'waiting' },
		[AppointmentStatus.CONFIRMED]: { label: 'Confirmado: aguardando o cliente', tone: 'ready' },
		[AppointmentStatus.REFUSED]: { label: 'Recusado', tone: 'stopped' },
		[AppointmentStatus.CANCELED_BY_CUSTOMER]: { label: 'Cancelado pelo cliente', tone: 'stopped' },
		[AppointmentStatus.CANCELED_BY_STORE]: { label: 'Cancelado pela loja', tone: 'stopped' },
		[AppointmentStatus.COMPLETED]: { label: 'Concluído', tone: 'done' },
		[AppointmentStatus.NO_SHOW]: { label: 'Cliente não compareceu', tone: 'stopped' },
	},
}

const ACTION_TEXTS: Record<AppointmentAction, OrderActionPresentation> = {
	[AppointmentAction.ACCEPT]: { label: 'Aceitar', destructive: false },
	[AppointmentAction.REFUSE]: { label: 'Recusar', destructive: true },
	[AppointmentAction.COMPLETE]: { label: 'Marcar como concluído', destructive: false },
	[AppointmentAction.MARK_NO_SHOW]: { label: 'Não compareceu', destructive: true },
	[AppointmentAction.CANCEL_BY_STORE]: { label: 'Cancelar agendamento', destructive: true },
	[AppointmentAction.CANCEL_BY_CUSTOMER]: { label: 'Cancelar agendamento', destructive: true },
}

export const getAppointmentStatusPresentation = (status: AppointmentStatus, viewer: Viewer): StatusPresentation => {
	return STATUS_TEXTS[viewer][status]
}

export const getAppointmentActionPresentation = (action: AppointmentAction): OrderActionPresentation => {
	return ACTION_TEXTS[action]
}

export const getAppointmentActions = (status: AppointmentStatus, viewer: Viewer): AppointmentAction[] => {
	return getAvailableActions(APPOINTMENT_TRANSITIONS, status, viewer)
}

/** Agendamentos que ocupam a agenda: pendentes (reserva temporária) e confirmados. */
export const isAppointmentHoldingSlot = (status: AppointmentStatus): boolean => {
	return status === AppointmentStatus.AWAITING_APPROVAL || status === AppointmentStatus.CONFIRMED
}
