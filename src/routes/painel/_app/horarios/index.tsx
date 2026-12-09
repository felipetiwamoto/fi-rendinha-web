import { Alert, Button, Skeleton } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../api/query-keys.ts'
import { myStoreApi } from '../../../../api/stores/index.ts'
import type { OpeningHours } from '../../../../api/stores/types.ts'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { NoticeComponent } from '../../../../components/ui/notice/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { OpeningMode } from '../../../../domain/opening-hours/enums.ts'
import { hasWeeklyScheduleErrors } from '../../../../domain/opening-hours/index.ts'
import type { WeeklySchedule } from '../../../../domain/opening-hours/types.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import { WeeklyScheduleEditorComponent } from '../-components/weekly-schedule-editor/index.tsx'
import './styles.css'
import type { OpeningHoursFormComponentProps, OpeningHoursPageProps } from './types.ts'

const block = 'opening_hours_page'

const MODE_NOTICES: Record<Exclude<OpeningMode, 'SCHEDULE'>, string> = {
	[OpeningMode.OPEN]:
		'A loja está marcada como sempre aberta: estes horários voltam a valer quando o Início estiver em "Pelo horário".',
	[OpeningMode.CLOSED]:
		'A loja está fechada: estes horários voltam a valer quando o Início estiver em "Pelo horário".',
}

/** O formulário só monta com os dados carregados, para o estado inicial vir do servidor. */
const OpeningHoursFormComponent = ({ initial, timezone }: OpeningHoursFormComponentProps): JSX.Element => {
	const [draft, setDraft] = useState<WeeklySchedule>(initial.schedule)
	const queryClient = useQueryClient()

	const save = useMutation({
		// o modo é trocado no Início: salva com o que estiver valendo agora, não com o do carregamento
		mutationFn: (schedule: WeeklySchedule) => {
			const current = queryClient.getQueryData<OpeningHours>(queryKeys.openingHours)
			return myStoreApi.updateOpeningHours({ mode: current?.mode ?? initial.mode, schedule })
		},
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.openingHours, saved)
			void queryClient.invalidateQueries({ queryKey: ['public-store'] })
			showSuccessNotification('Horários salvos.')
		},
	})

	const invalid = hasWeeklyScheduleErrors(draft)
	const changed = JSON.stringify(draft) !== JSON.stringify(initial.schedule)

	return (
		<>
			{initial.mode !== OpeningMode.SCHEDULE && (
				<NoticeComponent tone="warning">
					{MODE_NOTICES[initial.mode]} <Link to="/painel">Ir para o Início</Link>
				</NoticeComponent>
			)}

			<CardComponent padding="none" className={`${block}__card`}>
				<WeeklyScheduleEditorComponent value={draft} onChange={setDraft} />
			</CardComponent>

			<p className={`${block}__hint`}>
				Horários no fuso {timezone.replace('_', ' ')}. Para atravessar a meia-noite, use um término menor que o
				início, como 18:00 às 02:00.
			</p>

			{save.error && <Alert color="red">{save.error.message}</Alert>}

			<div className={`${block}__footer`}>
				<Button
					variant="default"
					disabled={!changed || save.isPending}
					onClick={() => setDraft(initial.schedule)}
				>
					Desfazer alterações
				</Button>
				<Button loading={save.isPending} disabled={invalid || !changed} onClick={() => save.mutate(draft)}>
					Salvar horários
				</Button>
			</div>
		</>
	)
}

const OpeningHoursPage = (_props: OpeningHoursPageProps): JSX.Element => {
	const openingHours = useQuery({ queryKey: queryKeys.openingHours, queryFn: myStoreApi.getOpeningHours })
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	return (
		<>
			<PageHeaderComponent
				title="Horário de atendimento"
				description="Quando a página da loja aparece aberta e aceita pedidos. Vale enquanto o Início estiver em “Pelo horário”."
			/>

			{openingHours.error && <Alert color="red">{openingHours.error.message}</Alert>}
			{(openingHours.isLoading || profile.isLoading) && <Skeleton height={480} radius="lg" />}
			{openingHours.data && profile.data && (
				<OpeningHoursFormComponent
					key={openingHours.dataUpdatedAt}
					initial={openingHours.data}
					timezone={profile.data.timezone}
				/>
			)}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/horarios/')({ component: OpeningHoursPage })
