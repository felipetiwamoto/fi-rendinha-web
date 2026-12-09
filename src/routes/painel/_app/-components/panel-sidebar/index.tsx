import { Link, useLocation } from '@tanstack/react-router'
import type { JSX } from 'react'
import { isServicesFeatureEnabled } from '../../../../../api/stores/index.ts'
import { IconComponent } from '../../../../../components/ui/icon/index.tsx'
import type { StoreMenuGroup, StoreMenuItem } from '../../types.ts'
import './styles.css'
import type { PanelSidebarComponentProps } from './types.ts'

const block = 'panel_sidebar_component'

const HOME_ITEM: StoreMenuItem = { to: '/painel', label: 'Início' }

const MENU_GROUPS: StoreMenuGroup[] = [
	{
		label: 'Produtos',
		items: [
			{ to: '/painel/pedidos', label: 'Pedidos' },
			{ to: '/painel/cardapios', label: 'Cardápios' },
			{ to: '/painel/produtos', label: 'Produtos' },
			{ to: '/painel/categorias', label: 'Categorias' },
			{ to: '/painel/tags', label: 'Tags' },
			{ to: '/painel/horarios', label: 'Horário de atendimento' },
			{ to: '/painel/atendimento', label: 'Consumo, retirada e entrega' },
			{ to: '/painel/cardapios/pagina', label: 'Página do cardápio' },
		],
	},
	{
		label: 'Serviços',
		services: true,
		items: [
			{ to: '/painel/agendamentos', label: 'Agendamentos' },
			{ to: '/painel/servicos', label: 'Serviços' },
			{ to: '/painel/servicos/agenda', label: 'Agenda de serviços' },
			{ to: '/painel/servicos/pagina', label: 'Página de serviços' },
		],
	},
	{
		label: 'Loja',
		items: [
			{ to: '/painel/loja', label: 'Dados da loja' },
			{ to: '/painel/link', label: 'Link e QR code' },
		],
	},
]

/** Com o módulo de serviços desligado, a seção dele nem aparece. */
const visibleGroups = MENU_GROUPS.filter((group) => !group.services || isServicesFeatureEnabled)

const ALL_ITEMS = [HOME_ITEM, ...visibleGroups.flatMap((group) => group.items)]

/** O item mais específico vence: /painel/servicos/agenda não acende "Serviços", e /painel só acende no Início. */
const findActiveItem = (pathname: string): StoreMenuItem | undefined => {
	const normalized = pathname.replace(/\/+$/, '') || '/'

	return ALL_ITEMS.filter((item) => {
		if (item.to === HOME_ITEM.to) return normalized === HOME_ITEM.to
		return normalized === item.to || normalized.startsWith(`${item.to}/`)
	}).sort((itemA, itemB) => itemB.to.length - itemA.to.length)[0]
}

export const PanelSidebarComponent = ({ publicSlug, onNavigate }: PanelSidebarComponentProps): JSX.Element => {
	const { pathname } = useLocation()
	const activeItem = findActiveItem(pathname)

	const renderLink = (item: StoreMenuItem): JSX.Element => {
		const isActive = activeItem?.to === item.to

		return (
			<Link
				key={item.to}
				to={item.to}
				className={`${block}__link${isActive ? ` ${block}__link--active` : ''}`}
				aria-current={isActive ? 'page' : undefined}
				activeOptions={{ exact: true }}
				onClick={onNavigate}
			>
				{item.label}
			</Link>
		)
	}

	return (
		<nav className={block} aria-label="Menu do painel">
			<div className={`${block}__group`}>{renderLink(HOME_ITEM)}</div>
			{visibleGroups.map((group) => (
				<div key={group.label} className={`${block}__group`}>
					<p className={`${block}__label`}>{group.label}</p>
					{group.items.map(renderLink)}
				</div>
			))}
			{publicSlug && (
				<a
					className={`${block}__public_link`}
					href={`/loja/cardapio/${publicSlug}`}
					target="_blank"
					rel="noopener noreferrer"
				>
					<IconComponent name="external" size={16} />
					Ver minha página pública
				</a>
			)}
		</nav>
	)
}
