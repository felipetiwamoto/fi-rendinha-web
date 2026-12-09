import { Alert, Button, NumberInput, SegmentedControl, Skeleton } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { isServicesFeatureEnabled, myStoreApi } from '../../../../../api/stores/index.ts'
import type { ServiceSettings } from '../../../../../api/stores/types.ts'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { PageHeaderComponent } from '../../../../../components/ui/page-header/index.tsx'
import { SwitchRowComponent } from '../../../../../components/ui/switch-row/index.tsx'
import {
	WEEKDAY_LABELS,
	WEEKDAY_ORDER,
	hasWeeklyScheduleErrors,
	isOvernight,
} from '../../../../../domain/opening-hours/index.ts'
import type { TimeInterval, WeeklySchedule } from '../../../../../domain/opening-hours/types.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { WeeklyScheduleEditorComponent } from '../../-components/weekly-schedule-editor/index.tsx'
import './styles.css'
import type { ServiceScheduleFormComponentProps, ServiceSchedulePageProps, SlotPreview } from './types.ts'

const block = 'service_schedule_page'

/** A API aceita só estes intervalos. */
const SLOT_OPTIONS = [
	{ value: '15', label: '15 min' },
	{ value: '30', label: '30 min' },
	{ value: '60', label: '1 h' },
]

const PREVIEW_LIMIT = 12

const toMinutes = (time: string): number => {
	const [hours, minutes] = time.split(':').map(Number)
	return hours * 60 + minutes
}

const toTime = (minutes: number): string => {
	const pad = (value: number): string => String(value).padStart(2, '0')
	return `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`
}

/** Inícios possíveis num intervalo; um intervalo que vira a noite vai até 24:00 do mesmo dia na prévia. */
const listStarts = (interval: TimeInterval, slotMinutes: number): string[] => {
	const start = toMinutes(interval.start)
	const end = isOvernight(interval) ? 24 * 60 : toMinutes(interval.end)
	const starts: string[] = []

	for (let minute = start; minute < end; minute += slotMinutes) starts.push(toTime(minute))
	return starts
}

/** A prévia usa o primeiro dia com atendimento: mostra para a loja o que o cliente vai ver. */
const buildPreview = (schedule: WeeklySchedule, slotMinutes: number): SlotPreview | null => {
	const weekday = WEEKDAY_ORDER.find((day) => schedule[day].length > 0)
	if (!weekday) return null

	const starts = schedule[weekday].flatMap((interval) => listStarts(interval, slotMinutes))
	return { dayLabel: WEEKDAY_LABELS[weekday], starts }
}

const ServiceScheduleFormComponent = ({ initial }: ServiceScheduleFormComponentProps): JSX.Element => {
	const [draft, setDraft] = useState<ServiceSettings>(initial)
	const queryClient = useQueryClient()

	const save = useMutation({
		mutationFn: myStoreApi.updateServiceSettings,
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.serviceSettings, saved)
			showSuccessNotification('Agenda de serviços salva.')
		},
	})

	const invalidCapacity = !Number.isInteger(draft.capacity) || draft.capacity < 1
	const invalid = hasWeeklyScheduleErrors(draft.schedule) || invalidCapacity
	const changed = JSON.stringify(draft) !== JSON.stringify(initial)
	const preview = buildPreview(draft.schedule, draft.slotMinutes)

	return (
		<>
			<CardComponent padding="md" tone={draft.enabled ? 'success' : 'default'}>
				<SwitchRowComponent
					title="Receber agendamentos"
					description="Desligado, a página da loja não mostra serviços. Os agendamentos já feitos continuam aqui."
					checked={draft.enabled}
					onChange={(enabled) => setDraft({ ...draft, enabled })}
				/>
			</CardComponent>

			<div className={`${block}__columns`}>
				<CardComponent padding="md" className={`${block}__settings`}>
					<CardComponent.Header title="Como os horários são oferecidos" />
					<div className={`${block}__field`}>
						<span className={`${block}__label`} id={`${block}-slot`}>
							Um horário a cada
						</span>
						<SegmentedControl
							aria-labelledby={`${block}-slot`}
							data={SLOT_OPTIONS}
							value={String(draft.slotMinutes)}
							onChange={(value) => setDraft({ ...draft, slotMinutes: Number(value) })}
						/>
					</div>
					<NumberInput
						label="Atendimentos ao mesmo tempo"
						description="Quantas pessoas a loja atende em paralelo no mesmo horário."
						min={1}
						max={20}
						allowDecimal={false}
						value={draft.capacity}
						onChange={(value) => setDraft({ ...draft, capacity: typeof value === 'number' ? value : 0 })}
						error={invalidCapacity ? 'Informe pelo menos 1.' : undefined}
					/>
				</CardComponent>

				<CardComponent padding="md" tone="muted" className={`${block}__preview`}>
					<CardComponent.Header
						size="sm"
						title="Como o cliente vê"
						description={preview ? `${preview.dayLabel}, para um serviço curto` : undefined}
					/>
					{!preview && (
						<p className={`${block}__hint`}>Abra pelo menos um dia abaixo para ver os horários.</p>
					)}
					{preview && (
						<div className={`${block}__slots`}>
							{preview.starts.slice(0, PREVIEW_LIMIT).map((start) => (
								<span key={start} className={`${block}__slot`}>
									{start}
								</span>
							))}
							{preview.starts.length > PREVIEW_LIMIT && (
								<span className={`${block}__more`}>+{preview.starts.length - PREVIEW_LIMIT}</span>
							)}
						</div>
					)}
				</CardComponent>
			</div>

			<CardComponent padding="none">
				<div className={`${block}__schedule_header`}>
					<CardComponent.Header
						title="Dias e horários de atendimento"
						description="Separado do horário da loja: dá para vender produtos o dia todo e atender serviços só à tarde. Um serviço só é oferecido se couber inteiro num intervalo."
					/>
				</div>
				<WeeklyScheduleEditorComponent
					value={draft.schedule}
					onChange={(schedule) => setDraft({ ...draft, schedule })}
				/>
			</CardComponent>

			{save.error && <Alert color="red">{save.error.message}</Alert>}

			<div className={`${block}__footer`}>
				<Button variant="default" disabled={!changed || save.isPending} onClick={() => setDraft(initial)}>
					Desfazer alterações
				</Button>
				<Button loading={save.isPending} disabled={invalid || !changed} onClick={() => save.mutate(draft)}>
					Salvar agenda
				</Button>
			</div>
		</>
	)
}

const ServiceSchedulePage = (_props: ServiceSchedulePageProps): JSX.Element => {
	const settings = useQuery({ queryKey: queryKeys.serviceSettings, queryFn: myStoreApi.getServiceSettings })

	return (
		<>
			<PageHeaderComponent
				title="Agenda de serviços"
				description="Quando a loja atende com hora marcada e quantos clientes cabem em cada horário."
			/>
			{settings.error && <Alert color="red">{settings.error.message}</Alert>}
			{settings.isLoading && <Skeleton height={480} radius="lg" />}
			{settings.data && <ServiceScheduleFormComponent initial={settings.data} />}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/servicos/agenda/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: ServiceSchedulePage,
})
