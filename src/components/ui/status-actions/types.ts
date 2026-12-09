import type { MantineSize } from '@mantine/core'

export type StatusActionItem = {
	key: string
	label: string
	/** Ações que encerram algo pedem confirmação antes de acontecer. */
	destructive: boolean
}

export type StatusActionsComponentProps = {
	actions: StatusActionItem[]
	/** Frase do diálogo de confirmação das ações destrutivas. */
	confirmText: string
	size?: MantineSize
	onAct: (key: string) => Promise<unknown>
}
