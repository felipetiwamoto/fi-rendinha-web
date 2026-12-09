export type WhatsappButtonComponentProps = {
	phone: string
	/** Mensagem inicial, já montada pelo domain/whatsapp. */
	message: string
	label?: string
	/** Quem atende, para o leitor de tela: "Chamar João no WhatsApp". */
	contactName?: string
	/** Só o ícone, nas listas. */
	iconOnly?: boolean
	size?: 'sm' | 'md'
	fullWidth?: boolean
}
