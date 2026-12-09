import type { JSX } from 'react'
import { OpeningMode } from '../../../../../domain/opening-hours/enums.ts'
import './styles.css'
import type { StoreStatusBannerComponentProps } from './types.ts'

const block = 'store_status_banner_component'

type BannerTexts = {
	title: string
	hint: string
}

const getTexts = ({ mode, isOpen, todayHours }: StoreStatusBannerComponentProps): BannerTexts => {
	if (mode === OpeningMode.OPEN)
		return { title: 'Loja aberta agora', hint: 'Aceitando pedidos até você fechar manualmente.' }
	if (mode === OpeningMode.CLOSED)
		return { title: 'Loja fechada', hint: 'Os clientes veem o cardápio, mas não conseguem pedir.' }

	return { title: isOpen ? 'Aberta pelo horário' : 'Fechada pelo horário', hint: `Hoje: ${todayHours}.` }
}

/** A faixa que diz, em uma linha, se a loja está recebendo pedidos agora e por quê. */
export const StoreStatusBannerComponent = (props: StoreStatusBannerComponentProps): JSX.Element => {
	const { title, hint } = getTexts(props)

	return (
		<div className={`${block} ${block}--${props.isOpen ? 'open' : 'closed'}`} role="status">
			<span className={`${block}__dot`} aria-hidden="true" />
			<span className={`${block}__title`}>{title}</span>
			<span className={`${block}__hint`}>{hint}</span>
		</div>
	)
}
