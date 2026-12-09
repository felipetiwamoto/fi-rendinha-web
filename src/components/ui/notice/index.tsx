import type { JSX } from 'react'
import './styles.css'
import type { NoticeComponentProps } from './types.ts'

const block = 'notice_component'

/** Recado em destaque suave: bege (informação), verde (pagamento pelo WhatsApp) ou amarelo de atenção. */
export const NoticeComponent = ({ tone = 'default', children }: NoticeComponentProps): JSX.Element => {
	return (
		<div className={`${block} ${block}--${tone}`} role={tone === 'danger' ? 'alert' : undefined}>
			{children}
		</div>
	)
}
