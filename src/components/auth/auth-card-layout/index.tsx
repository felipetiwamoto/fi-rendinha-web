import type { JSX } from 'react'
import { BrandComponent } from '../../ui/brand/index.tsx'
import './styles.css'
import type { AuthCardLayoutComponentProps } from './types.ts'

const block = 'auth_card_layout_component'

/**
 * Moldura das telas sem login. Loja: apresentação no papel quadriculado e o cartão ao lado.
 * Cliente: só o cartão, com a marca dentro, centralizado sobre o papel.
 */
export const AuthCardLayoutComponent = ({
	brandSuffix,
	pitch,
	footer,
	children,
}: AuthCardLayoutComponentProps): JSX.Element => {
	if (pitch)
		return (
			<main className={`${block} ${block}--split`}>
				<section className={`${block}__pitch grid-paper`}>
					<BrandComponent to="/" suffix={brandSuffix} size="lg" />
					<div className={`${block}__pitch_content`}>{pitch}</div>
				</section>
				<section className={`${block}__side`}>
					<div className={`${block}__content`}>
						<div className={`${block}__card`}>{children}</div>
						{footer && <div className={`${block}__footer`}>{footer}</div>}
					</div>
				</section>
			</main>
		)

	return (
		<main className={`${block} ${block}--centered grid-paper`}>
			<div className={`${block}__content`}>
				<div className={`${block}__card`}>
					<div className={`${block}__brand`}>
						<BrandComponent to="/" suffix={brandSuffix} />
					</div>
					{children}
				</div>
				{footer && <div className={`${block}__footer`}>{footer}</div>}
			</div>
		</main>
	)
}
