import type { JSX } from 'react'
import './styles.css'
import type { TagComponentProps } from './types.ts'

const block = 'tag_component'

/** Etiqueta pequena de produto, ex.: "Sem glúten". */
export const TagComponent = ({ label }: TagComponentProps): JSX.Element => {
	return <span className={block}>{label}</span>
}
