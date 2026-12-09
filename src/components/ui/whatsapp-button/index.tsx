import { Button } from '@mantine/core'
import type { JSX } from 'react'
import { buildWhatsappUrl, formatPhone } from '../../../domain/whatsapp/index.ts'
import type { WhatsappButtonComponentProps } from './types.ts'

const block = 'whatsapp_button_component'

/** Todo telefone exibido abre uma conversa no WhatsApp com a mensagem já preenchida. */
export const WhatsappButtonComponent = ({
	phone,
	message,
	label,
	size = 'xs',
}: WhatsappButtonComponentProps): JSX.Element => {
	return (
		<Button
			className={block}
			component="a"
			href={buildWhatsappUrl(phone, message)}
			target="_blank"
			rel="noopener noreferrer"
			variant="default"
			size={size}
			aria-label={`Conversar no WhatsApp com ${formatPhone(phone)}`}
		>
			{label ?? `WhatsApp ${formatPhone(phone)}`}
		</Button>
	)
}
