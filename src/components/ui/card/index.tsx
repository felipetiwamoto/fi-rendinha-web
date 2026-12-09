import type { JSX } from 'react'
import './styles.css'
import type {
	CardComponentProps,
	CardFooterComponentProps,
	CardHeaderComponentProps,
	CardRowComponentProps,
} from './types.ts'

const block = 'card_component'

/** Cabeçalho do cartão: título, texto de apoio e algo à direita (um link, um contador). */
const CardHeaderComponent = ({ title, description, aside, size = 'md' }: CardHeaderComponentProps): JSX.Element => {
	return (
		<div className={`${block}__header`}>
			<div className={`${block}__heading`}>
				{size === 'sm' ? (
					<h2 className={`${block}__title ${block}__title--sm`}>{title}</h2>
				) : (
					<h2 className={`${block}__title`}>{title}</h2>
				)}
				{description && <p className={`${block}__description`}>{description}</p>}
			</div>
			{aside && <div className={`${block}__aside`}>{aside}</div>}
		</div>
	)
}

/** Rodapé com as ações de um formulário, alinhadas à direita. */
const CardFooterComponent = ({ children }: CardFooterComponentProps): JSX.Element => {
	return <div className={`${block}__footer`}>{children}</div>
}

/** Linha de uma lista dentro do cartão, com a divisória embaixo. */
const CardRowComponent = ({ children, className }: CardRowComponentProps): JSX.Element => {
	return <div className={[`${block}__row`, className].filter(Boolean).join(' ')}>{children}</div>
}

/** A superfície de papel do design: fundo claro, borda fina e cantos de 14px. */
export const CardComponent = ({
	as: Element = 'section',
	padding = 'none',
	tone = 'default',
	className,
	children,
	...rest
}: CardComponentProps): JSX.Element => {
	const classes = [block, `${block}--padding_${padding}`, `${block}--${tone}`, className].filter(Boolean).join(' ')

	return (
		<Element className={classes} {...rest}>
			{children}
		</Element>
	)
}

CardComponent.Header = CardHeaderComponent
CardComponent.Footer = CardFooterComponent
CardComponent.Row = CardRowComponent
