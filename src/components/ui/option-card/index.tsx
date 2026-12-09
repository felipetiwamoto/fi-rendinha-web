import type { JSX } from 'react'
import './styles.css'
import type { OptionCardComponentProps } from './types.ts'

const block = 'option_card_component'

/** Uma escolha entre várias, em forma de cartão com a bolinha de rádio. */
export const OptionCardComponent = ({
	title,
	description,
	aside,
	selected,
	disabled,
	compact,
	onSelect,
}: OptionCardComponentProps): JSX.Element => {
	const classes = [block, selected && `${block}--selected`, compact && `${block}--compact`].filter(Boolean).join(' ')

	return (
		<button type="button" className={classes} aria-pressed={selected} disabled={disabled} onClick={onSelect}>
			<span className={`${block}__radio`} aria-hidden="true" />
			<span className={`${block}__content`}>
				<span className={`${block}__title`}>{title}</span>
				{description && <span className={`${block}__description`}>{description}</span>}
			</span>
			{aside && <span className={`${block}__aside`}>{aside}</span>}
		</button>
	)
}
