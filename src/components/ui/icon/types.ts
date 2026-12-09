export type IconName =
	| 'whatsapp'
	| 'search'
	| 'plus'
	| 'external'
	| 'link'
	| 'check'
	| 'arrow'
	| 'menu'
	| 'qr'
	| 'box'
	| 'calendar'
	| 'list'
	| 'chevron'

export type IconComponentProps = {
	name: IconName
	size?: number
}
