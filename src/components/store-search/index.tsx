import { Combobox, Loader, TextInput, useCombobox } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState, type JSX } from 'react'
import { queryKeys } from '../../api/query-keys.ts'
import { publicStoresApi } from '../../api/stores/index.ts'
import type { StoreSearchResult } from '../../api/stores/types.ts'
import { IconComponent } from '../ui/icon/index.tsx'
import './styles.css'
import type { StoreSearchComponentProps } from './types.ts'

const block = 'store_search_component'

/** A API só busca a partir de 2 letras. */
const MIN_QUERY_LENGTH = 2
/** Espera o cliente parar de digitar antes de buscar. */
const DEBOUNCE_MS = 250
/** O nome de uma loja muda pouco: a mesma busca não precisa ir de novo à API por um minuto. */
const RESULTS_STALE_MS = 60_000

/** "Rebouças, Curitiba": diferencia lojas com o mesmo nome. */
const describePlace = (store: StoreSearchResult): string => {
	return [store.district, store.city].filter(Boolean).join(', ')
}

/**
 * Busca de lojas pelo nome com autocompletar. Só leva à página de uma loja que existe:
 * a escolha é sempre uma das sugestões, e cada sugestão já traz o link da loja.
 */
export const StoreSearchComponent = ({ className }: StoreSearchComponentProps): JSX.Element => {
	const [value, setValue] = useState<string>('')
	const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() })
	const navigate = useNavigate()

	const [debouncedValue] = useDebouncedValue(value.trim(), DEBOUNCE_MS)
	const canSearch = debouncedValue.length >= MIN_QUERY_LENGTH

	const results = useQuery({
		queryKey: queryKeys.storeSearch(debouncedValue.toLowerCase()),
		queryFn: () => publicStoresApi.search(debouncedValue),
		enabled: canSearch,
		staleTime: RESULTS_STALE_MS,
	})

	const stores = canSearch ? (results.data ?? []) : []
	const isSearching = canSearch && results.isFetching

	// a cada resposta nova, Enter já abre a primeira sugestão, sem precisar descer com a seta;
	// só depende da resposta, para não desfazer a escolha feita com as setas a cada render
	const { selectFirstOption } = combobox
	useEffect(() => {
		if (results.data && results.data.length > 0) selectFirstOption()
	}, [results.data, selectFirstOption])

	const openStore = (publicSlug: string): void => {
		combobox.closeDropdown()
		setValue('')
		void navigate({ to: '/loja/cardapio/$slug', params: { slug: publicSlug } })
	}

	const renderFeedback = (): JSX.Element | null => {
		if (isSearching && stores.length === 0) return <Combobox.Empty>Buscando lojas...</Combobox.Empty>
		if (results.isError) return <Combobox.Empty>Não deu para buscar agora. Tente de novo.</Combobox.Empty>
		if (!results.isFetching && stores.length === 0)
			return <Combobox.Empty>Nenhuma loja com esse nome.</Combobox.Empty>

		return null
	}

	return (
		<Combobox
			store={combobox}
			onOptionSubmit={openStore}
			classNames={{ dropdown: `${block}__dropdown`, option: `${block}__option` }}
		>
			<Combobox.Target>
				<TextInput
					className={className ? `${block} ${className}` : block}
					type="search"
					aria-label="Buscar loja pelo nome"
					placeholder="Buscar loja pelo nome"
					autoComplete="off"
					leftSection={<IconComponent name="search" size={16} />}
					rightSection={isSearching ? <Loader size={16} /> : null}
					value={value}
					onChange={(event) => {
						setValue(event.currentTarget.value)
						combobox.openDropdown()
					}}
					onFocus={() => combobox.openDropdown()}
					onBlur={() => combobox.closeDropdown()}
				/>
			</Combobox.Target>

			<Combobox.Dropdown hidden={!canSearch}>
				<Combobox.Options>
					{stores.map((store) => (
						<Combobox.Option key={store.publicSlug} value={store.publicSlug}>
							<span className={`${block}__name`}>{store.name}</span>
							{describePlace(store) && <span className={`${block}__place`}>{describePlace(store)}</span>}
						</Combobox.Option>
					))}
					{renderFeedback()}
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	)
}
