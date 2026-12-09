import type { HttpRequestOptions } from './types.ts'

/** Mensagens da SN Auth traduzidas para a tela. */
const MESSAGES: Record<string, string> = {
	'Invalid credentials': 'E-mail ou senha incorretos.',
	'Invalid or expired token': 'Código inválido ou expirado.',
	'Invalid token': 'O código deve ter 6 dígitos.',
	'Email already in use': 'Este e-mail já está cadastrado.',
	'Wait before requesting a new code': 'Aguarde um minuto antes de pedir outro código.',
	'Too many attempts, try again later': 'Muitas tentativas. Tente de novo em alguns minutos.',
	'Invalid email': 'E-mail inválido.',
	'Invalid name': 'Nome inválido.',
	'Password must have at least 8 characters': 'A senha deve ter pelo menos 8 caracteres.',
	'Password must have at most 72 bytes': 'A senha está longa demais.',
	'Invalid API key': 'O serviço de login não está configurado. Avise o suporte do Rendinha.',
	'Invalid refresh token': 'Sua sessão expirou. Entre novamente.',
	Unauthorized: 'Sua sessão expirou. Entre novamente.',
}

const NETWORK_ERROR_MESSAGE = 'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.'

export class ApiError extends Error {
	readonly status: number
	/** Mensagem original da API, para comparar em código. */
	readonly code: string

	constructor(status: number, code: string, message?: string) {
		// a fi-rendinha-api já responde em português; só as mensagens da SN Auth passam pelo dicionário
		super(message ?? MESSAGES[code] ?? (code || 'Algo deu errado. Tente novamente.'))
		this.status = status
		this.code = code
	}
}

export const request = async <T>(baseUrl: string, path: string, options: HttpRequestOptions = {}): Promise<T> => {
	const { method = 'GET', body, query, authorization } = options
	const url = new URL(`${baseUrl}${path}`, window.location.origin)
	for (const [key, value] of Object.entries(query ?? {}))
		if (value !== undefined) url.searchParams.set(key, String(value))

	const headers: Record<string, string> = {}
	if (body !== undefined) headers['Content-Type'] = 'application/json'
	if (authorization) headers.Authorization = authorization

	let response: Response
	try {
		response = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
	} catch {
		throw new ApiError(0, 'Network error', NETWORK_ERROR_MESSAGE)
	}

	const data = await response.json().catch(() => null)
	if (response.ok) return data as T

	// o proxy responde 5xx quando a SN Auth está fora do ar
	if (response.status >= 500 && !data?.error)
		throw new ApiError(response.status, 'Server error', NETWORK_ERROR_MESSAGE)
	throw new ApiError(response.status, data?.error ?? '')
}

/** Em dev o Vite repassa /api para a fi-rendinha-api (API_URL do .env). */
export const API_URL = import.meta.env.VITE_API_URL ?? '/api'

/** Rotas públicas da fi-rendinha-api (página da loja, agenda): sem token. */
export const publicRequest = <T>(path: string, options: HttpRequestOptions = {}): Promise<T> => {
	return request<T>(API_URL, path, options)
}
