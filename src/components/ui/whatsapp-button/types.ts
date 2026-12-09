import type { MantineSize } from '@mantine/core'

export type WhatsappButtonComponentProps = {
	phone: string
	/** Mensagem inicial, já montada pelo domain/whatsapp. */
	message: string
	label?: string
	size?: MantineSize
}
