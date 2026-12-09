import { Alert, Button, Group, NumberInput, Select, Skeleton, Switch } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { isServicesFeatureEnabled, myStoreApi } from '../../../../../api/stores/index.ts'
import type { ServiceSettings } from '../../../../../api/stores/types.ts'
import { PageHeaderComponent } from '../../../../../components/ui/page-header/index.tsx'
import { hasWeeklyScheduleErrors } from '../../../../../domain/opening-hours/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { WeeklyScheduleEditorComponent } from '../../-components/weekly-schedule-editor/index.tsx'
import './styles.css'
import type { ServiceScheduleFormComponentProps, ServiceSchedulePageProps } from './types.ts'

const block = 'service_schedule_page'

const SLOT_OPTIONS = [
	{ value: '15', label: 'A cada 15 minutos' },
	{ value: '30', label: 'A cada 30 minutos' },
	{ value: '60', label: 'A cada 1 hora' },
]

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

	return (
		<div className={`${block}__form`}>
			<section className={`${block}__section`}>
				<Switch
					size="md"
					label="Receber agendamentos"
					description="Desligado, a página da loja não mostra serviços. Os agendamentos já feitos continuam aqui."
					checked={draft.enabled}
					onChange={(event) => setDraft({ ...draft, enabled: event.currentTarget.checked })}
				/>
			</section>

			<section className={`${block}__section`}>
				<h2 className={`${block}__subtitle`}>Como os horários são oferecidos</h2>
				<Group grow align="flex-start">
					<Select
						label="Início dos horários"
						description="De quanto em quanto tempo o cliente pode começar."
						data={SLOT_OPTIONS}
						allowDeselect={false}
						value={String(draft.slotMinutes)}
						onChange={(value) => setDraft({ ...draft, slotMinutes: Number(value ?? draft.slotMinutes) })}
					/>
					<NumberInput
						label="Atendimentos ao mesmo tempo"
						description="Quantas pessoas a loja atende em paralelo."
						min={1}
						max={20}
						allowDecimal={false}
						value={draft.capacity}
						onChange={(value) => setDraft({ ...draft, capacity: typeof value === 'number' ? value : 0 })}
						error={invalidCapacity ? 'Informe pelo menos 1.' : undefined}
					/>
				</Group>
			</section>

			<section className={`${block}__section`}>
				<h2 className={`${block}__subtitle`}>Dias e horários de atendimento</h2>
				<p className={`${block}__description`}>
					Separado do horário da loja: dá para vender produtos o dia todo e atender serviços só à tarde. Um
					serviço só é oferecido se couber inteiro dentro de um intervalo.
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
					Salvar agenda
				</Button>
			</Group>
		</div>
	)
}

const ServiceSchedulePage = (_props: ServiceSchedulePageProps): JSX.Element => {
	const settings = useQuery({ queryKey: queryKeys.serviceSettings, queryFn: myStoreApi.getServiceSettings })

	return (
		<div className={block}>
			<PageHeaderComponent
				title="Agenda de serviços"
				description="Quando a loja atende com hora marcada e quantos clientes cabem em cada horário."
			/>
			{settings.error && <Alert color="red">{settings.error.message}</Alert>}
			{settings.isLoading && <Skeleton height={480} radius="md" />}
			{settings.data && <ServiceScheduleFormComponent initial={settings.data} />}
		</div>
	)
}

export const Route = createFileRoute('/painel/_app/servicos/agenda/')({
	/** Módulo de serviços desligado: as rotas deixam de existir. */
	beforeLoad: () => {
		if (!isServicesFeatureEnabled) throw notFound()
	},
	component: ServiceSchedulePage,
})
