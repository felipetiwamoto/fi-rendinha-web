export type PanelTopbarComponentProps = {
	storeName?: string
	accountName?: string
	isMenuOpen: boolean
	onToggleMenu: () => void
	onLogout: () => void
}
