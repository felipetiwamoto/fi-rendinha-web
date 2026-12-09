import type { StatusTransitions } from './types.ts'

/** Ações que um ator pode executar a partir do status atual, na ordem em que foram declaradas. */
export const getAvailableActions = <TAction extends string, TStatus extends string, TActor extends string>(
	transitions: StatusTransitions<TAction, TStatus, TActor>,
	status: TStatus,
	actor: TActor,
): TAction[] => {
	const actions = Object.keys(transitions) as TAction[]
	return actions.filter((action) => transitions[action].actor === actor && transitions[action].from.includes(status))
}

/** Status de destino, ou erro quando a ação não vale para o status atual ou para esse ator. */
export const applyTransition = <TAction extends string, TStatus extends string, TActor extends string>(
	transitions: StatusTransitions<TAction, TStatus, TActor>,
	status: TStatus,
	action: TAction,
	actor: TActor,
): TStatus => {
	const transition = transitions[action]
	if (transition.actor !== actor) throw new Error('Ação não permitida para quem está executando.')
	if (!transition.from.includes(status)) throw new Error('Ação não permitida para o status atual.')
	return transition.to
}
