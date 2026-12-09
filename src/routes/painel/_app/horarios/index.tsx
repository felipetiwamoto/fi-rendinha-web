import { Alert, Button, Group, SegmentedControl, Skeleton } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { myStoreApi } from '../../../../api/stores/index.ts'
import type { OpeningHours } from '../../../../api/stores/types.ts'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { StatusBadgeComponent } from '../../../../components/ui/status-badge/index.tsx'
import { OpeningMode } from '../../../../domain/opening-hours/enums.ts'
import { hasWeeklyScheduleErrors, isStoreOpen } from '../../../../domain/opening-hours/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { WeeklyScheduleEditorComponent } from '../-components/weekly-schedule-editor/index.tsx'
import './styles.css'
import type { OpeningHoursFormComponentProps, OpeningHoursPageProps } from './types.ts'

const block = 'opening_hours_page'

const MODE_OPTIONS = [
	{ value: OpeningMode.SCHEDULE, label: 'Conforme os horários' },
	{ value: OpeningMode.OPEN, label: 'Sempre aberta' },
	{ value: OpeningMode.CLOSED, label: 'Fechada' },
]

const MODE_DESCRIPTIONS: Record<OpeningMode, string> = {
	[OpeningMode.SCHEDULE]: 'Abre e fecha sozinha seguindo os intervalos abaixo.',
	[OpeningMode.OPEN]: 'Aparece aberta o tempo todo, ignorando os intervalos. Útil num dia de plantão.',
	[OpeningMode.CLOSED]: 'Aparece fechada e não recebe pedidos, ignorando os intervalos. Útil em férias.',
}

/** O formulário só monta com os dados carregados, para o estado inicial vir do servidor. */
const OpeningHoursFormComponent = ({ initial, timezone }: OpeningHoursFormComponentProps): JSX.Element => {
	const [draft, setDraft] = useState<OpeningHours>(initial)
	const queryClient = useQueryClient()

	const save = useMutation({
		mutationFn: myStoreApi.updateOpeningHours,
		onSuccess: async (saved) => {
			queryClient.setQueryData(queryKeys.openingHours, saved)
			showSuccessNotification('Horários salvos.')
		},
	})

	const invalid = hasWeeklyScheduleErrors(draft.schedule)
	const openNow = isStoreOpen(draft.mode, draft.schedule, timezone)
	const changed = JSON.stringify(draft) !== JSON.stringify(initial)

	return (
		<div className={`${block}__form`}>
			<section className={`${block}__mode`}>
				<div className={`${block}__mode_header`}>
					<h2 className={`${block}__subtitle`}>Funcionamento</h2>
					<StatusBadgeComponent
						label={openNow ? 'Aberta agora' : 'Fechada agora'}
						tone={openNow ? 'ready' : 'stopped'}
					/>
				</div>
				<SegmentedControl
					data={MODE_OPTIONS}
					value={draft.mode}
					onChange={(mode) => setDraft({ ...draft, mode: mode as OpeningMode })}
					fullWidth
				/>
				<p className={`${block}__mode_description`}>{MODE_DESCRIPTIONS[draft.mode]}</p>
			</section>

			<section className={`${block}__schedule`}>
				<h2 className={`${block}__subtitle`}>Intervalos por dia</h2>
				<p className={`${block}__mode_description`}>
					Horários no fuso {timezone.replace('_', ' ')}. Para atravessar a meia-noite, use um término menor
					que o início (ex.: 18:00 às 02:00).
				</p>
				<WeeklyScheduleEditorComponent
					value={draft.schedule}
					onChange={(schedule) => setDraft({ ...draft, schedule })}
				/>
			</section>

			{save.error && <Alert color="red">{save.error.message}</Alert>}

			<Group className={`${block}__footer`} justify="flex-end">
				<Button variant="default" disabled={!changed || save.isPending} onClick={() => setDraft(initial)}>
					Desfazer alterações
				</Button>
				<Button loading={save.isPending} disabled={invalid || !changed} onClick={() => save.mutate(draft)}>
					Salvar horários
				</Button>
			</Group>
		</div>
	)
}

const OpeningHoursPage = (_props: OpeningHoursPageProps): JSX.Element => {
	const openingHours = useQuery({ queryKey: queryKeys.openingHours, queryFn: myStoreApi.getOpeningHours })
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Horário de atendimento"
				description="Define quando a página da loja aparece aberta e aceita pedidos de produtos."
			/>

			{openingHours.error && <Alert color="red">{openingHours.error.message}</Alert>}
			{(openingHours.isLoading || profile.isLoading) && <Skeleton height={480} radius="md" />}
			{openingHours.data && profile.data && (
				<OpeningHoursFormComponent initial={openingHours.data} timezone={profile.data.timezone} />
			)}
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/horarios/')({ component: OpeningHoursPage })
