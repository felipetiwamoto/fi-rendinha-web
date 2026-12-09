import { Button } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { IconComponent } from '../../../components/ui/icon/index.tsx'
import './styles.css'
import type { PlanCardComponentProps } from './types.ts'

const block = 'plan_card_component'

/** Um plano de assinatura: preço cheio riscado, preço com desconto e o que vem incluído. */
export const PlanCardComponent = ({
	name,
	description,
	originalPrice,
	price,
	period,
	note,
	badge,
	features,
	actionLabel,
	highlighted,
}: PlanCardComponentProps): JSX.Element => {
	return (
		<article className={highlighted ? `${block} ${block}--highlighted` : block}>
			<div className={`${block}__header`}>
				<div className={`${block}__heading`}>
					<h3 className={`${block}__title`}>{name}</h3>
					<p className={`${block}__description`}>{description}</p>
				</div>
				{badge && <span className={`${block}__badge`}>{badge}</span>}
			</div>
			<div className={`${block}__pricing`}>
				<p className={`${block}__original`}>
					De <s>{originalPrice}</s> por
				</p>
				<p className={`${block}__price`}>
					<span className={`${block}__amount`}>{price}</span>
					<span className={`${block}__period`}>{period}</span>
				</p>
				{note && <p className={`${block}__note`}>{note}</p>}
			</div>
			<ul className={`${block}__features`}>
				{features.map((feature) => (
					<li key={feature} className={`${block}__features_item`}>
						<span className={`${block}__check`}>
							<IconComponent name="check" size={18} />
						</span>
						{feature}
					</li>
				))}
			</ul>
			<Button
				className={`${block}__action`}
				size="xl"
				variant={highlighted ? 'filled' : 'default'}
				renderRoot={(props) => <Link to="/painel/cadastro" {...props} />}
			>
				{actionLabel}
			</Button>
		</article>
	)
}
