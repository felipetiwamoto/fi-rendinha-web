/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_AUTH_URL?: string
	readonly VITE_API_URL?: string
	readonly VITE_AUTH_TWO_FACTOR?: string
	readonly VITE_FEATURE_SERVICES?: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}
