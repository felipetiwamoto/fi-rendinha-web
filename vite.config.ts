import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, lazyPlugins, loadEnv, type ProxyOptions } from 'vite-plus'

/**
 * Lojas e clientes são contas separadas: cada um é um projeto na SN Auth, com a própria chave.
 * As chaves ficam no .env/.env.local sem prefixo VITE_, então só o dev server enxerga, nunca o bundle.
 * Sem chave própria, cada conta usa SN_AUTH_API_KEY (um projeto só para lojas e clientes).
 */
const authEnv = loadEnv('development', process.cwd(), 'SN_AUTH_')
const authTarget = authEnv.SN_AUTH_URL ?? 'http://127.0.0.1:3333'

/** Para onde o `vp dev` manda as chamadas /api (API_URL do .env, sem prefixo VITE_). */
const apiTarget = loadEnv('development', process.cwd(), 'API_').API_URL ?? 'http://127.0.0.1:3334'

const createAuthProxy = (prefix: string, apiKey: string | undefined): ProxyOptions => ({
	target: authTarget,
	changeOrigin: true,
	rewrite: (path: string): string => path.replace(prefix, ''),
	headers: { 'x-api-key': apiKey ?? '' },
})

// https://vite.dev/config/
export default defineConfig({
	staged: { '*': 'vp check --fix' },
	// mesmo estilo do sn-auth-web
	fmt: {
		semi: false,
		singleQuote: true,
		trailingComma: 'all',
		printWidth: 100,
		ignorePatterns: ['src/routeTree.gen.ts'],
		// código: tab (largura 4) e 120 colunas; tipos ficam em várias linhas (objectWrap preserve)
		overrides: [
			{
				files: ['**/*.{ts,tsx,js,mjs,cjs,css}'],
				options: { useTabs: true, tabWidth: 4, printWidth: 120, objectWrap: 'preserve' },
			},
		],
	},
	lint: {
		ignorePatterns: ['src/routeTree.gen.ts'],
		plugins: ['react', 'typescript', 'oxc'],
		rules: {
			'react/rules-of-hooks': 'error',
			'react/only-export-components': ['warn', { allowConstantExport: true }],
			'vite-plus/prefer-vite-plus-imports': 'error',
			'typescript/explicit-function-return-type': ['error', { allowExpressions: true }],
			'typescript/no-explicit-any': 'error',
			'eslint/no-else-return': 'error',
			'eslint/no-lonely-if': 'error',
		},
		overrides: [
			{
				// rotas exportam `Route` junto do componente; o autoCodeSplitting já separa os dois
				files: ['src/routes/**'],
				rules: { 'react/only-export-components': 'off' },
			},
		],
		options: { typeAware: true, typeCheck: true },
		jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
	},
	// o front chama /auth/<conta> e o Vite injeta a chave; /api vai para a fi-rendinha-api sem o prefixo
	server: {
		proxy: {
			'/api': {
				target: apiTarget,
				changeOrigin: true,
				rewrite: (path: string): string => path.replace(/^\/api/, ''),
			},
			'/auth/store': createAuthProxy('/auth/store', authEnv.SN_AUTH_STORE_API_KEY || authEnv.SN_AUTH_API_KEY),
			'/auth/customer': createAuthProxy(
				'/auth/customer',
				authEnv.SN_AUTH_CUSTOMER_API_KEY || authEnv.SN_AUTH_API_KEY,
			),
		},
	},
	devtools: {
		// Remove this `apply` property to enable devtools for build as well
		apply: 'serve',
	},
	// o plugin do TanStack Router precisa vir antes do react(): ele gera o src/routeTree.gen.ts
	plugins: lazyPlugins(() => [
		tanstackRouter({
			target: 'react',
			autoCodeSplitting: true,
			// arquivos de apoio das pages: não são rotas
			routeFileIgnorePattern: '^(types|enums|tests|utils)\\.tsx?$',
		}),
		react(),
	]),
})
