import type { JSX } from 'react'
import './styles.css'
import type { InputAddonComponentProps } from './types.ts'

const block = 'input_addon_component'

/**
 * Bloco cinza grudado no campo ("R$", "km", "min"). Vai na leftSection ou rightSection do Mantine;
 * o CSS pinta a seção inteira para virar o "addon" do design.
 */
export const InputAddonComponent = ({ children, mono }: InputAddonComponentProps): JSX.Element => {
	return <span className={`${block}${mono ? ` ${block}--mono` : ''}`}>{children}</span>
}
