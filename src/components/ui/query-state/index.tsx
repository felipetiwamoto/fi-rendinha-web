import { Alert, Button, Skeleton, Stack } from '@mantine/core'
import type { JSX } from 'react'
import './styles.css'
import type { QueryStateComponentProps } from './types.ts'

const block = 'query_state_component'

/**
 * Os quatro estados de toda região que carrega dados: carregando (no formato do que vem),
 * erro (o que quebrou e como tentar de novo), vazio (o que entra aqui e a ação que preenche) e cheio.
 */
export const QueryStateComponent = ({
	isLoading,
	error,
	isEmpty,
	emptyTitle,
	emptyDescription,
	emptyAction,
	skeletonRows = 4,
	skeletonHeight = 56,
	onRetry,
	children,
}: QueryStateComponentProps): JSX.Element => {
	if (isLoading)
		return (
			<Stack className={block} gap="xs" aria-busy="true" aria-label="Carregando">
				{Array.from({ length: skeletonRows }, (_, index) => (
					<Skeleton key={index} height={skeletonHeight} radius="sm" />
				))}
			</Stack>
		)

	if (error)
		return (
			<Alert className={`${block}__error`} color="red" title="Não foi possível carregar">
				<Stack gap="sm" align="flex-start">
					<span>{error.message}</span>
					{onRetry && (
						<Button variant="default" size="xs" onClick={onRetry}>
							Tentar de novo
						</Button>
					)}
				</Stack>
			</Alert>
		)

	if (isEmpty)
		return (
			<div className={`${block}__empty`}>
				<p className={`${block}__empty_title`}>{emptyTitle}</p>
				{emptyDescription && <p className={`${block}__empty_description`}>{emptyDescription}</p>}
				{emptyAction && <div className={`${block}__empty_action`}>{emptyAction}</div>}
			</div>
		)

	return <>{children}</>
}
