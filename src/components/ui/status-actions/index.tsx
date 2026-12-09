import { Button, Group } from '@mantine/core'
import { useState, type JSX } from 'react'
import { showErrorNotification } from '../../../utils/notifications/index.ts'
import { ConfirmDialogComponent } from '../confirm-dialog/index.tsx'
import type { StatusActionItem, StatusActionsComponentProps } from './types.ts'

const block = 'status_actions_component'

/** A primeira ação que não encerra nada move o fluxo para frente: é a principal e fica por último, à direita. */
const sortActions = (actions: StatusActionItem[]): StatusActionItem[] => {
	const primary = actions.find((action) => !action.destructive)
	const others = actions.filter((action) => action !== primary)
	const destructive = others.filter((action) => action.destructive)
	const neutral = others.filter((action) => !action.destructive)

	return [...destructive, ...neutral, ...(primary ? [primary] : [])]
}

const getVariant = (action: StatusActionItem, primary: StatusActionItem | undefined): string => {
	if (action.destructive) return 'outline'
	if (action === primary) return 'filled'
	return 'default'
}

/**
 * Botões das próximas ações de um pedido ou agendamento. Quais aparecem vem do domínio;
 * aqui só se decide a aparência e a confirmação das que encerram algo.
 */
export const StatusActionsComponent = ({
	actions,
	confirmText,
	size = 'sm',
	onAct,
}: StatusActionsComponentProps): JSX.Element | null => {
	const [pendingKey, setPendingKey] = useState<string | null>(null)
	const [confirming, setConfirming] = useState<StatusActionItem | null>(null)
	const [confirmError, setConfirmError] = useState<string | undefined>(undefined)

	if (actions.length === 0) return null

	const sortedActions = sortActions(actions)
	const primaryAction = actions.find((action) => !action.destructive)

	const run = async (action: StatusActionItem): Promise<void> => {
		setPendingKey(action.key)
		setConfirmError(undefined)
		try {
			await onAct(action.key)
			setConfirming(null)
		} catch (error) {
			const failure = error instanceof Error ? error : new Error('Não foi possível concluir a ação.')
			if (action.destructive) setConfirmError(failure.message)
			else showErrorNotification(failure)
		} finally {
			setPendingKey(null)
		}
	}

	const closeConfirm = (): void => {
		setConfirming(null)
		setConfirmError(undefined)
	}

	return (
		<Group className={block} gap="xs" wrap="wrap">
			{sortedActions.map((action) => (
				<Button
					key={action.key}
					size={size}
					variant={getVariant(action, primaryAction)}
					color={action.destructive ? 'red' : undefined}
					loading={pendingKey === action.key && !action.destructive}
					disabled={pendingKey !== null && pendingKey !== action.key}
					onClick={() => (action.destructive ? setConfirming(action) : void run(action))}
				>
					{action.label}
				</Button>
			))}

			<ConfirmDialogComponent
				opened={confirming !== null}
				title={confirming?.label ?? ''}
				confirmLabel={confirming?.label ?? ''}
				loading={pendingKey !== null}
				error={confirmError}
				onConfirm={() => confirming && void run(confirming)}
				onClose={closeConfirm}
			>
				{confirmText}
			</ConfirmDialogComponent>
		</Group>
	)
}
