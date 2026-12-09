import { storeRequest } from '../auth/index.ts'
import type {
	Category,
	CategoryInput,
	CrudApi,
	Menu,
	MenuInput,
	Product,
	ProductInput,
	Tag,
	TagInput,
} from './types.ts'

/** CRUD do painel (categorias, tags, produtos, serviços): mesmas rotas em /my-store/<recurso>. */
export const createStoreCrud = <TEntity, TInput>(resource: string): CrudApi<TEntity, TInput> => ({
	list: () => storeRequest<TEntity[]>(`/my-store/${resource}`),
	create: (input) => storeRequest<TEntity>(`/my-store/${resource}`, { method: 'POST', body: input }),
	update: (id, input) => storeRequest<TEntity>(`/my-store/${resource}/${id}`, { method: 'PUT', body: input }),
	remove: (id) => storeRequest<void>(`/my-store/${resource}/${id}`, { method: 'DELETE' }),
})

/** Apagar uma categoria ou tag só desfaz o vínculo; o produto continua existindo. */
export const categoriesApi = createStoreCrud<Category, CategoryInput>('categories')

export const tagsApi = createStoreCrud<Tag, TagInput>('tags')

export const productsApi = createStoreCrud<Product, ProductInput>('products')

export const menusApi = {
	list: (): Promise<Menu[]> => storeRequest('/my-store/menus'),
	get: (menuId: string): Promise<Menu> => storeRequest(`/my-store/menus/${menuId}`),
	create: (input: MenuInput): Promise<Menu> => storeRequest('/my-store/menus', { method: 'POST', body: input }),
	update: (menuId: string, input: MenuInput): Promise<Menu> =>
		storeRequest(`/my-store/menus/${menuId}`, { method: 'PUT', body: input }),
	remove: (menuId: string): Promise<void> => storeRequest(`/my-store/menus/${menuId}`, { method: 'DELETE' }),
	/** A API desativa o anterior e ativa o novo na mesma transação: nunca dois ativos. */
	activate: (menuId: string): Promise<Menu> => storeRequest(`/my-store/menus/${menuId}/activate`, { method: 'POST' }),
	deactivate: (menuId: string): Promise<Menu> =>
		storeRequest(`/my-store/menus/${menuId}/deactivate`, { method: 'POST' }),
	addProducts: (menuId: string, productIds: string[]): Promise<Menu> =>
		storeRequest(`/my-store/menus/${menuId}/products`, { method: 'POST', body: { productIds } }),
	removeProducts: (menuId: string, productIds: string[]): Promise<Menu> =>
		storeRequest(`/my-store/menus/${menuId}/products/remove`, { method: 'POST', body: { productIds } }),
}
