export type NamedItemCreateCardComponentProps = {
	/** "Nova categoria" */
	title: string
	/** Frase curta sob o título, dizendo para que serve. */
	description: string
	/** "categoria" ou "tag", para as mensagens de erro e o botão. */
	noun: string
	placeholder: string
	/** Nomes já usados, em minúsculas: o mesmo nome duas vezes confunde o cliente. */
	existingNames: string[]
	onCreate: (name: string) => Promise<unknown>
}
