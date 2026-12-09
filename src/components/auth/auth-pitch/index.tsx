import type { JSX } from 'react'
import { AuthPitchVariant } from './enums.ts'
import './styles.css'
import type { AuthPitchComponentProps, AuthPitchStep } from './types.ts'

const block = 'auth_pitch_component'

const SIGNUP_STEPS: AuthPitchStep[] = [
	{ title: 'Crie a conta', text: 'Nome da loja, WhatsApp e endereço.' },
	{ title: 'Monte o cardápio', text: 'Produtos, preços e categorias.' },
	{ title: 'Divulgue o link', text: 'Pedidos chegam no painel e no WhatsApp.' },
]

/** O texto à esquerda das telas de entrada da loja. */
export const AuthPitchComponent = ({ variant }: AuthPitchComponentProps): JSX.Element => {
	if (variant === AuthPitchVariant.SIGNUP)
		return (
			<div className={block}>
				<h2 className={`${block}__title`}>Sua loja no ar em três passos.</h2>
				<ol className={`${block}__steps`}>
					{SIGNUP_STEPS.map((step, index) => (
						<li key={step.title} className={`${block}__step`}>
							<span className={`${block}__number`}>{index + 1}</span>
							<span className={`${block}__step_content`}>
								<span className={`${block}__step_title`}>{step.title}</span>
								<span className={`${block}__text`}>{step.text}</span>
							</span>
						</li>
					))}
				</ol>
			</div>
		)

	return (
		<div className={block}>
			<h2 className={`${block}__title`}>Os pedidos da sua loja, num lugar só.</h2>
			<p className={`${block}__text`}>
				Aceite, prepare e entregue. O cliente acompanha cada passo e fala com você no WhatsApp.
			</p>
		</div>
	)
}
