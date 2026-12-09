import { Button } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { menusApi } from '../../../../api/catalog/index.ts'
import type { Menu } from '../../../../api/catalog/types.ts'
import { queryKeys } from '../../../../api/query-keys.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { IconComponent } from '../../../../components/ui/icon/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { QueryStateComponent } from '../../../../components/ui/query-state/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { showErrorNotification, showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { MenuCreateFormComponent } from '../-components/menu-create-form/index.tsx'
import { MenuEditFormComponent } from '../-components/menu-edit-form/index.tsx'
import { MenuRemoveConfirmComponent } from '../-components/menu-remove-confirm/index.tsx'
import './styles.css'
import type { MenusPageProps } from './types.ts'

const block = 'menus_page'

const formatProductCount = (count: number): string => {
	if (count === 0) return 'Nenhum produto'
	return count === 1 ? '1 produto' : `${count} produtos`
}

const MenusPage = (_props: MenusPageProps): JSX.Element => {
	const [isCreating, setIsCreating] = useState<boolean>(false)
	const [editing, setEditing] = useState<Menu | null>(null)
	const [removing, setRemoving] = useState<Menu | null>(null)
	const queryClient = useQueryClient()
	const navigate = useNavigate()

	const menus = useQuery({ queryKey: queryKeys.menus, queryFn: menusApi.list })

	const activate = useMutation({
		mutationFn: menusApi.activate,
		onSuccess: async (menu) => {
			await queryClient.invalidateQueries({ queryKey: queryKeys.menus })
			showSuccessNotification(`${menu.name} agora é o cardápio da loja.`)
		},
		onError: showErrorNotification,
	})

	const items = menus.data ?? []
	// o ativo primeiro: é o que o cliente está vendo agora
	const sorted = [...items].sort((menuA, menuB) => Number(menuB.active) - Number(menuA.active))

	return (
		<>
			<PageHeaderComponent
				title="Cardápios"
				description="Monte cardápios diferentes e troque o ativo com um clique. Só um fica ativo por vez."
				actions={
					<Button leftSection={<IconComponent name="plus" size={16} />} onClick={() => setIsCreating(true)}>
						Novo cardápio
					</Button>
				}
			/>

			<QueryStateComponent
				isLoading={menus.isLoading}
				error={menus.error}
				isEmpty={items.length === 0}
				emptyTitle="Nenhum cardápio ainda"
				emptyDescription="Sem um cardápio ativo, a página da loja não mostra produtos."
				emptyAction={<Button onClick={() => setIsCreating(true)}>Criar o primeiro cardápio</Button>}
				onRetry={() => void menus.refetch()}
			>
				<div className={`${block}__grid`}>
					{sorted.map((menu) => (
						<CardComponent
							key={menu.id}
							as="article"
							padding="md"
							tone={menu.active ? 'success' : 'default'}
							className={`${block}__item`}
						>
							<div className={`${block}__header`}>
								<h2 className={`${block}__title`}>{menu.name}</h2>
								<StatusBadgeComponent
									label={menu.active ? 'Ativo na loja' : 'Inativo'}
									tone={menu.active ? 'ready' : 'neutral'}
								/>
							</div>
							<p className={`${block}__description`}>{menu.description || 'Sem descrição.'}</p>
							<p className={`${block}__count`}>{formatProductCount(menu.productIds.length)}</p>
							<div className={`${block}__actions`}>
								<Button
									variant="default"
									renderRoot={(props) => (
										<Link
											to="/painel/cardapios/$menuId/produtos"
											params={{ menuId: menu.id }}
											{...props}
										/>
									)}
								>
									Escolher produtos
								</Button>
								{!menu.active && (
									<Button
										variant="light"
										loading={activate.isPending && activate.variables === menu.id}
										onClick={() => activate.mutate(menu.id)}
									>
										Ativar
									</Button>
								)}
								<Button variant="subtle" onClick={() => setEditing(menu)}>
									Editar
								</Button>
								<Button variant="subtle" color="red" onClick={() => setRemoving(menu)}>
									Remover
								</Button>
							</div>
						</CardComponent>
					))}
					<button type="button" className={`${block}__new`} onClick={() => setIsCreating(true)}>
						<IconComponent name="plus" size={20} />
						Novo cardápio
					</button>
				</div>
			</QueryStateComponent>

			<MenuCreateFormComponent
				opened={isCreating}
				onCreated={(menu) =>
					void navigate({ to: '/painel/cardapios/$menuId/produtos', params: { menuId: menu.id } })
				}
				onClose={() => setIsCreating(false)}
			/>
			<MenuEditFormComponent key={editing?.id} menu={editing} onClose={() => setEditing(null)} />
			<MenuRemoveConfirmComponent menu={removing} onClose={() => setRemoving(null)} />
		</>
	)
}

export const Route = createFileRoute('/painel/_app/cardapios/')({ component: MenusPage })
