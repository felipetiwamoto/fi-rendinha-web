import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core'
import type { JSX } from 'react'
import type { ConfirmDialogComponentProps } from './types.ts'

const block = 'confirm_dialog_component'

/** Base visual dos *-remove-confirm e das ações de status que encerram algo. */
export const ConfirmDialogComponent = ({
	opened,
	title,
	children,
	confirmLabel,
	loading,
	error,
	onConfirm,
	onClose,
}: ConfirmDialogComponentProps): JSX.Element => {
	return (
		<Modal className={block} opened={opened} onClose={onClose} title={title} centered>
			<Stack>
				{error && <Alert color="red">{error}</Alert>}
				<Text size="sm">{children}</Text>
				<Group justify="flex-end">
					<Button variant="default" onClick={onClose} disabled={loading}>
						Voltar
					</Button>
					<Button color="red" variant="filled" loading={loading} onClick={onConfirm}>
						{confirmLabel}
					</Button>
				</Group>
			</Stack>
		</Modal>
	)
}
