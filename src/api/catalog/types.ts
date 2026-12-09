export type Category = {
	id: string
	name: string
}

export type CategoryInput = {
	name: string
}

export type Tag = {
	id: string
	name: string
}

export type TagInput = {
	name: string
}

export type Product = {
	id: string
	name: string
	description: string
	priceCents: number
	active: boolean
	categoryIds: string[]
	tagIds: string[]
}

export type ProductInput = {
	name: string
	description: string
	priceCents: number
	active: boolean
	categoryIds: string[]
	tagIds: string[]
}

export type Menu = {
	id: string
	name: string
	description: string
	/** Só um cardápio ativo por loja; ativar um desativa o anterior na mesma operação. */
	active: boolean
	productIds: string[]
}

export type MenuInput = {
	name: string
	description: string
}

export type CrudApi<TEntity, TInput> = {
	list: () => Promise<TEntity[]>
	create: (input: TInput) => Promise<TEntity>
	update: (id: string, input: TInput) => Promise<TEntity>
	remove: (id: string) => Promise<void>
}
