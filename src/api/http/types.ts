export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export type HttpRequestOptions = {
	method?: HttpMethod
	body?: unknown
	query?: Record<string, string | number | undefined>
	/** Header Authorization já montado (Bearer ...). */
	authorization?: string
}
