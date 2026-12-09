import type { JSX } from 'react'
import { BrandComponent } from '../../ui/brand/index.tsx'
import './styles.css'
import type { AuthCardLayoutComponentProps } from './types.ts'

const block = 'auth_card_layout_component'

/** Moldura das telas sem login: marca em cima, o cartão no centro, a troca de tipo de conta embaixo. */
export const AuthCardLayoutComponent = ({
	brandSuffix,
	footer,
	children,
}: AuthCardLayoutComponentProps): JSX.Element => {
	return (
		<main className={block}>
			<div className={`${block}__content`}>
				<div className={`${block}__brand`}>
					<BrandComponent suffix={brandSuffix} />
				</div>
				<section className={`${block}__card`}>{children}</section>
				{footer && <div className={`${block}__footer`}>{footer}</div>}
			</div>
		</main>
	)
}
