import { AccountType } from '../../api/auth/enums.ts'

/** Loja e cliente têm telas de login próprias; os fluxos são os mesmos, mudam só os destinos. */
export const AUTH_ROUTES = {
	[AccountType.STORE]: {
		login: '/painel/entrar',
		register: '/painel/cadastro',
		forgotPassword: '/painel/recuperar-senha',
		home: '/painel/pedidos',
	},
	[AccountType.CUSTOMER]: {
		login: '/entrar',
		register: '/cadastro',
		forgotPassword: '/recuperar-senha',
		home: '/conta/pedidos',
	},
} as const

/** Só aceita caminhos internos no ?redirect=, para ninguém montar um link que manda para outro site. */
export const getSafeRedirect = (redirect: unknown): string | undefined => {
	if (typeof redirect !== 'string') return undefined
	if (!redirect.startsWith('/') || redirect.startsWith('//')) return undefined
	return redirect
}
