import {
	Button,
	Input,
	createTheme,
	defaultVariantColorsResolver,
	type CSSVariablesResolver,
	type MantineColorsTuple,
	type VariantColorsResolver,
} from '@mantine/core'

/**
 * O Mantine pede 10 tons por cor. Aqui todos apontam para os tokens do design (src/styles/tokens.css),
 * para nenhuma cor existir fora deles, e o modo escuro vir de graça.
 */
const createTokenTuple = (soft: string, main: string, strong: string): MantineColorsTuple => [
	soft,
	soft,
	soft,
	main,
	main,
	main,
	main,
	strong,
	strong,
	strong,
]

/** No modo escuro o Mantine lê os tons "dark": do texto (0) ao fundo (9). */
const darkTuple: MantineColorsTuple = [
	'var(--text)',
	'var(--text-2)',
	'var(--muted)',
	'var(--faint)',
	'var(--line-strong)',
	'var(--line)',
	'var(--surface-2)',
	'var(--surface)',
	'var(--bg)',
	'var(--bg)',
]

const isColor = (color: string | undefined, name: string): boolean => color === name

/** As variantes do Mantine viram os botões do design: primário, padrão, suave, fantasma, perigo e WhatsApp. */
const variantColorResolver: VariantColorsResolver = (input) => {
	const defaultColors = defaultVariantColorsResolver(input)
	const isPrimary = input.color === undefined || isColor(input.color, 'tangerine')

	if (input.variant === 'filled' && isPrimary)
		return {
			background: 'var(--accent)',
			hover: 'var(--accent-hover)',
			color: 'var(--on-accent)',
			hoverColor: 'var(--on-accent)',
			border: 'var(--rule-hair) solid var(--accent-edge)',
		}

	if (input.variant === 'light' && isPrimary)
		return {
			background: 'var(--accent-soft)',
			hover: 'color-mix(in oklab, var(--accent-soft) 94%, var(--text))',
			color: 'var(--text)',
			hoverColor: 'var(--text)',
			border: 'var(--rule-hair) solid var(--accent-soft-line)',
		}

	if (input.variant === 'light' && isColor(input.color, 'green'))
		return {
			background: 'var(--green-soft)',
			hover: 'color-mix(in oklab, var(--green-soft) 94%, var(--text))',
			color: 'var(--green)',
			hoverColor: 'var(--green)',
			border: 'var(--rule-hair) solid var(--green-line)',
		}

	if (input.variant === 'outline' && isColor(input.color, 'red'))
		return {
			background: 'transparent',
			hover: 'var(--red-soft)',
			color: 'var(--red)',
			hoverColor: 'var(--red)',
			border: 'var(--rule-hair) solid var(--red-line)',
		}

	if (input.variant === 'subtle' && isColor(input.color, 'red'))
		return {
			background: 'transparent',
			hover: 'var(--red-soft)',
			color: 'var(--red)',
			hoverColor: 'var(--red)',
			border: 'var(--rule-hair) solid transparent',
		}

	if (input.variant === 'subtle')
		return {
			background: 'transparent',
			hover: 'var(--surface-2)',
			color: 'var(--text)',
			hoverColor: 'var(--text)',
			border: 'var(--rule-hair) solid transparent',
		}

	if (input.variant === 'default')
		return {
			background: 'var(--surface)',
			hover: 'var(--surface-2)',
			color: 'var(--text)',
			hoverColor: 'var(--text)',
			border: 'var(--rule-hair) solid var(--line-strong)',
		}

	return defaultColors
}

/** Alturas do design: 34 (pequeno), 40 (padrão) e 48 (grande). */
const BUTTON_HEIGHTS: Record<string, string> = {
	xs: '30px',
	sm: '34px',
	md: '40px',
	lg: '48px',
	xl: '52px',
}

const BUTTON_FONT_SIZES: Record<string, string> = {
	xs: '12.5px',
	sm: '13px',
	md: '14px',
	lg: '16px',
	xl: '16px',
}

export const theme = createTheme({
	primaryColor: 'tangerine',
	primaryShade: 5,
	colors: {
		tangerine: createTokenTuple('var(--accent-soft)', 'var(--accent)', 'var(--accent-hover)'),
		green: createTokenTuple('var(--green-soft)', 'var(--green)', 'var(--green)'),
		red: createTokenTuple('var(--red-soft)', 'var(--red)', 'var(--red)'),
		blue: createTokenTuple('var(--blue-soft)', 'var(--blue)', 'var(--blue)'),
		gray: createTokenTuple('var(--surface-2)', 'var(--muted)', 'var(--text-2)'),
		dark: darkTuple,
	},
	white: 'var(--surface)',
	black: 'var(--text)',
	variantColorResolver,
	defaultRadius: 'md',
	radius: {
		xs: '4px',
		sm: 'var(--radius-pill)',
		md: 'var(--radius-control)',
		lg: 'var(--radius-entry)',
		xl: 'var(--radius-entry)',
	},
	fontFamily: 'var(--font-body)',
	fontFamilyMonospace: 'var(--font-mono)',
	headings: { fontFamily: 'var(--font-display)', fontWeight: '600' },
	fontSizes: { xs: '12px', sm: '13px', md: '15px', lg: '17px', xl: '20px' },
	focusRing: 'never',
	cursorType: 'pointer',
	components: {
		Button: Button.extend({
			vars: (_theme, props) => {
				const size = typeof props.size === 'string' ? props.size : 'md'

				return {
					root: {
						'--button-height': BUTTON_HEIGHTS[size] ?? BUTTON_HEIGHTS.md,
						'--button-fz': BUTTON_FONT_SIZES[size] ?? BUTTON_FONT_SIZES.md,
					},
				}
			},
		}),
		Input: Input.extend({
			vars: () => ({
				wrapper: {
					'--input-height': 'var(--control-height)',
					'--input-fz': '15px',
				},
			}),
		}),
	},
})

/** As variáveis do Mantine também saem dos tokens; como os tokens já trocam no escuro, os dois modos são iguais. */
const schemeVariables = {
	'--mantine-color-body': 'var(--bg)',
	'--mantine-color-text': 'var(--text)',
	'--mantine-color-dimmed': 'var(--muted)',
	'--mantine-color-default': 'var(--surface)',
	'--mantine-color-default-hover': 'var(--surface-2)',
	'--mantine-color-default-color': 'var(--text)',
	'--mantine-color-default-border': 'var(--line-strong)',
	'--mantine-color-error': 'var(--red)',
	'--mantine-color-placeholder': 'var(--faint)',
	'--mantine-color-anchor': 'var(--text)',
}

export const cssVariablesResolver: CSSVariablesResolver = () => ({
	variables: {},
	light: schemeVariables,
	dark: schemeVariables,
})
