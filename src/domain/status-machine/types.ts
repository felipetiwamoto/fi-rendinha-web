export type StatusTransition<TStatus extends string, TActor extends string> = {
	from: TStatus[]
	to: TStatus
	actor: TActor
}

export type StatusTransitions<TAction extends string, TStatus extends string, TActor extends string> = Record<
	TAction,
	StatusTransition<TStatus, TActor>
>

/** Como um status aparece na tela: texto e o tom do selo. */
export type StatusTone = 'waiting' | 'active' | 'ready' | 'done' | 'stopped'

export type StatusPresentation = {
	label: string
	tone: StatusTone
}
