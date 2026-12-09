export type PanelSidebarComponentProps = {
	/** Link da vitrine; sem ele, o atalho "Ver minha página pública" não aparece. */
	publicSlug?: string
	/** Fecha o menu no celular depois de escolher uma tela. */
	onNavigate?: () => void
}
