import { ActionIcon, Button } from '@mantine/core'
import type { JSX } from 'react'
import { buildWhatsappUrl, formatPhone } from '../../../domain/whatsapp/index.ts'
import { IconComponent } from '../icon/index.tsx'
import type { WhatsappButtonComponentProps } from './types.ts'

const block = 'whatsapp_button_component'

/** Todo telefone exibido abre uma conversa no WhatsApp com a mensagem já preenchida. */
export const WhatsappButtonComponent = ({
	phone,
	message,
	label,
	contactName,
	iconOnly,
	size = 'md',
	fullWidth,
}: WhatsappButtonComponentProps): JSX.Element => {
	const href = buildWhatsappUrl(phone, message)
	const accessibleName = `Chamar ${contactName ?? formatPhone(phone)} no WhatsApp`

	if (iconOnly)
		return (
			<ActionIcon
				className={block}
				component="a"
				href={href}
				target="_blank"
				rel="noopener noreferrer"
				variant="light"
				color="green"
				size={size === 'sm' ? 34 : 40}
				aria-label={accessibleName}
			>
				<IconComponent name="whatsapp" />
			</ActionIcon>
		)

	return (
		<Button
			className={block}
			component="a"
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			variant="light"
			color="green"
			size={size}
			fullWidth={fullWidth}
			leftSection={<IconComponent name="whatsapp" />}
		>
			{label ?? 'Chamar no WhatsApp'}
		</Button>
	)
}
