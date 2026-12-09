import { createTheme, defaultVariantColorsResolver, type MantineColorsTuple } from '@mantine/core'
import type { CSSVariablesResolver, VariantColorsResolver } from '@mantine/core'

/**
 * O Mantine pede 10 tons por cor. Aqui todos apontam para os tokens do tema (src/styles/tokens.css),
 * para nenhuma cor existir fora deles.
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

/** O tangerina é sempre um preenchimento com tinta escura por cima, nunca texto. */
const variantColorResolver: VariantColorsResolver = (input) => {
	const defaultColors = defaultVariantColorsResolver(input)
	const isPrimary = input.color === undefined || input.color === 'tangerine'

	if (input.variant === 'filled' && isPrimary)
		return {
			...defaultColors,
			background: 'var(--color-accent)',
			hover: 'var(--color-focus)',
			color: 'var(--color-accent-ink)',
			border: 'var(--rule-hair) solid color-mix(in oklab, var(--color-accent) 78%, var(--color-ink))',
		}

	if (input.variant === 'light' && isPrimary)
		return {
			...defaultColors,
			background: 'var(--color-accent-soft)',
			hover: 'var(--color-accent-soft)',
			color: 'var(--color-ink)',
		}

	// texto laranja sobre manila não passa de 4,5:1; o laranja fica no fundo do hover, o texto em tinta
	if ((input.variant === 'subtle' || input.variant === 'outline') && isPrimary)
		return {
			...defaultColors,
			hover: 'var(--color-accent-soft)',
			color: 'var(--color-ink)',
		}

	return defaultColors
}

export const theme = createTheme({
	primaryColor: 'tangerine',
	primaryShade: 5,
	colors: {
		tangerine: createTokenTuple('var(--color-accent-soft)', 'var(--color-accent)', 'var(--color-focus)'),
		green: createTokenTuple('var(--color-green-soft)', 'var(--color-green)', 'var(--color-green)'),
		red: createTokenTuple('var(--color-paper-3)', 'var(--color-error)', 'var(--color-error)'),
		gray: createTokenTuple('var(--color-paper-3)', 'var(--color-muted)', 'var(--color-ink-2)'),
		dark: createTokenTuple('var(--color-muted)', 'var(--color-ink-2)', 'var(--color-ink)'),
	},
	white: 'var(--color-paper-2)',
	black: 'var(--color-ink)',
	variantColorResolver,
	defaultRadius: 'sm',
	radius: {
		xs: '4px',
		sm: 'var(--radius-pill)',
		md: 'var(--radius-card)',
		lg: 'var(--radius-entry)',
		xl: 'var(--radius-entry)',
	},
	fontFamily: 'var(--font-body)',
	fontFamilyMonospace: 'var(--font-outlier)',
	headings: { fontFamily: 'var(--font-display)', fontWeight: '600' },
	focusRing: 'never',
	cursorType: 'pointer',
})

/** As variáveis do Mantine também saem dos tokens: fundo, texto, bordas e erro. */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
	variables: {},
	light: {
		'--mantine-color-body': 'var(--color-paper)',
		'--mantine-color-text': 'var(--color-ink)',
		'--mantine-color-dimmed': 'var(--color-muted)',
		'--mantine-color-default': 'var(--color-paper-2)',
		'--mantine-color-default-hover': 'var(--color-paper-3)',
		'--mantine-color-default-color': 'var(--color-ink)',
		'--mantine-color-default-border': 'var(--color-rule)',
		'--mantine-color-error': 'var(--color-error)',
		'--mantine-color-placeholder': 'var(--color-muted)',
		'--mantine-color-anchor': 'var(--color-ink)',
	},
	dark: {},
})
