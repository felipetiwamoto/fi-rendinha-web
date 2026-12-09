import { ActionIcon, Button } from '@mantine/core'
import type { JSX } from 'react'
import { BrandComponent } from '../../../../../components/ui/brand/index.tsx'
import { IconComponent } from '../../../../../components/ui/icon/index.tsx'
import './styles.css'
import type { PanelTopbarComponentProps } from './types.ts'

const block = 'panel_topbar_component'

/** Marca / nome da loja à esquerda; quem está logado e "Sair" à direita. */
export const PanelTopbarComponent = ({
	storeName,
	accountName,
	isMenuOpen,
	onToggleMenu,
	onLogout,
}: PanelTopbarComponentProps): JSX.Element => {
	return (
		<header className={block}>
			<div className={`${block}__start`}>
				<ActionIcon
					className={`${block}__menu_button`}
					variant="subtle"
					size={40}
					aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
					aria-expanded={isMenuOpen}
					onClick={onToggleMenu}
				>
					<IconComponent name="menu" />
				</ActionIcon>
				<BrandComponent to="/painel" suffix={storeName} />
			</div>
			<div className={`${block}__end`}>
				{accountName && <span className={`${block}__account`}>{accountName}</span>}
				<Button variant="subtle" onClick={onLogout}>
					Sair
				</Button>
			</div>
		</header>
	)
}
