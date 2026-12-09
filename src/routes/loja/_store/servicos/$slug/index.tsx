import { Alert, Button, Skeleton } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { AccountType } from '../../../../../api/auth/enums.ts'
import { authApi } from '../../../../../api/auth/index.ts'
import { customerProfileApi } from '../../../../../api/customer-profile/index.ts'
import type { CustomerProfile } from '../../../../../api/customer-profile/types.ts'
import { queryKeys } from '../../../../../api/query-keys.ts'
import { publicServicesApi } from '../../../../../api/services/index.ts'
import { publicStoresApi } from '../../../../../api/stores/index.ts'
import { PhoneInputComponent } from '../../../../../components/ui/phone-input/index.tsx'
import { OptionCardComponent } from '../../../../../components/ui/option-card/index.tsx'
import { QueryStateComponent } from '../../../../../components/ui/query-state/index.tsx'
import { WhatsappButtonComponent } from '../../../../../components/ui/whatsapp-button/index.tsx'
import { formatMoney } from '../../../../../domain/money/index.ts'
import { useSessionStore } from '../../../../../stores/session/index.ts'
import { formatDurationMinutes, formatLongDate, formatShortDate } from '../../../../../utils/format/index.ts'
import { phoneSchema } from '../../../../../utils/form/index.ts'
import { showSuccessNotification } from '../../../../../utils/notifications/index.ts'
import { StorePageHeadComponent } from '../../-components/store-page-head/index.tsx'
import './styles.css'
import type { BookingConfirmComponentProps, BookingPageProps, BookingSearch } from './types.ts'

const block = 'booking_page'

/** Último passo: quem está logado confirma o telefone e pede; quem não está, entra e volta para cá. */
const BookingConfirmComponent = ({ slug, service, date, startTime }: BookingConfirmComponentProps): JSX.Element => {
	const isLogged = useSessionStore((state) => state.sessions.customer !== null)
	const href = useRouterState({ select: (state) => state.location.href })
	const [phone, setPhone] = useState<string | null>(null)
	const [submitted, setSubmitted] = useState<boolean>(false)
	const queryClient = useQueryClient()
	const navigate = useNavigate()

	const account = useQuery({
		queryKey: queryKeys.authAccount(AccountType.CUSTOMER),
		queryFn: authApi.customer.me,
		enabled: isLogged,
	})
	const profile = useQuery({
		queryKey: queryKeys.customerProfile,
		queryFn: (): Promise<CustomerProfile> => customerProfileApi.get(),
		enabled: account.isSuccess,
	})

	const request = useMutation({
		mutationFn: publicServicesApi.request,
		onSuccess: async (appointment) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: queryKeys.customerAppointments }),
				queryClient.invalidateQueries({ queryKey: queryKeys.availableDays(slug, service.id) }),
			])
			showSuccessNotification('Pedido de horário enviado. A loja confirma em breve.')
			void navigate({ to: '/conta/agendamentos/$appointmentId', params: { appointmentId: appointment.id } })
		},
		// alguém pegou o horário antes: a lista de horários precisa ser recarregada
		onError: () => void queryClient.invalidateQueries({ queryKey: queryKeys.availableDays(slug, service.id) }),
	})

	const summary = `${service.name}, ${formatLongDate(date)}, às ${startTime}`

	if (!isLogged) {
		return (
			<div className={`${block}__confirm`}>
				<p className={`${block}__summary`}>{summary}</p>
				<p className={`${block}__text`}>
					Para pedir o horário, entre na sua conta. Você volta para cá em seguida.
				</p>
				<Button renderRoot={(props) => <Link {...props} to="/entrar" search={{ redirect: href }} />}>
					Entrar para pedir este horário
				</Button>
			</div>
		)
	}

	if (!profile.data) return <Skeleton height={160} radius="md" />

	const currentPhone = phone ?? profile.data.phone
	const phoneError = phoneSchema.safeParse(currentPhone).error?.issues[0]?.message

	const submit = (): void => {
		setSubmitted(true)
		if (phoneError) return
		request.mutate({
			storeSlug: slug,
			serviceId: service.id,
			date,
			startTime,
			customerPhone: currentPhone.replace(/\D/g, ''),
		})
	}

	return (
		<form
			className={`${block}__confirm`}
			onSubmit={(event) => {
				event.preventDefault()
				submit()
			}}
			noValidate
		>
			<p className={`${block}__summary`}>{summary}</p>
			<PhoneInputComponent
				label="WhatsApp"
				description="A loja avisa por aqui se precisar mudar algo."
				value={currentPhone}
				onChange={setPhone}
				error={submitted ? phoneError : undefined}
			/>
			{request.error && <Alert color="red">{request.error.message}</Alert>}
			<Button type="submit" size="lg" fullWidth loading={request.isPending}>
				Pedir este horário
			</Button>
			<p className={`${block}__hint`}>
				O horário fica reservado para você enquanto a loja não responde. O pagamento você combina com a loja.
			</p>
		</form>
	)
}

const BookingPage = (_props: BookingPageProps): JSX.Element => {
	const { slug } = Route.useParams()
	const { servico, dia } = Route.useSearch()
	const navigate = Route.useNavigate()
	const [startTime, setStartTime] = useState<string | null>(null)

	const store = useQuery({ queryKey: queryKeys.publicStore(slug), queryFn: () => publicStoresApi.get(slug) })
	const services = useQuery({
		queryKey: queryKeys.publicServices(slug),
		queryFn: () => publicServicesApi.list(slug),
		enabled: Boolean(store.data?.servicesEnabled),
	})
	const days = useQuery({
		queryKey: queryKeys.availableDays(slug, servico ?? ''),
		queryFn: () => publicServicesApi.getAvailableDays(slug, servico ?? ''),
		enabled: Boolean(servico && store.data?.servicesEnabled),
	})

	const selectedService = services.data?.find((service) => service.id === servico)
	const selectedDay = days.data?.find((day) => day.date === dia)
	const validStartTime = startTime && selectedDay?.slots.includes(startTime) ? startTime : null

	const updateSearch = (next: BookingSearch): void => {
		setStartTime(null)
		void navigate({ search: next, replace: true })
	}

	if (store.data && !store.data.servicesEnabled) {
		return (
			<div className={block}>
				<StorePageHeadComponent
					title={store.data.profile.servicesPage.title}
					description="Esta loja não está recebendo agendamentos agora."
				/>
				<Button
					renderRoot={(props) => <Link {...props} to="/loja/cardapio/$slug" params={{ slug }} />}
					variant="default"
				>
					Ver o cardápio
				</Button>
			</div>
		)
	}

	return (
		<div className={block}>
			{store.data && (
				<StorePageHeadComponent
					storeName={store.data.profile.name}
					title={store.data.profile.servicesPage.title}
					description={store.data.profile.servicesPage.description}
					actions={
						<WhatsappButtonComponent
							phone={store.data.profile.phone}
							contactName={store.data.profile.name}
							message={`Olá, vim pela página de serviços da ${store.data.profile.name} no sistema Rendinha.`}
							label="Falar com a loja"
						/>
					}
				/>
			)}

			<div className={`${block}__columns`}>
				<section className={`${block}__step`}>
					<h2 className={`${block}__subtitle`}>1. Escolha o serviço</h2>
					<QueryStateComponent
						isLoading={store.isLoading || services.isLoading}
						error={store.error ?? services.error}
						isEmpty={(services.data ?? []).length === 0}
						emptyTitle="Nenhum serviço disponível"
						emptyDescription="A loja ainda não cadastrou serviços para agendar."
						skeletonRows={2}
						onRetry={() => void services.refetch()}
					>
						<div className={`${block}__services`} role="group" aria-label="Serviços">
							{(services.data ?? []).map((service) => (
								<OptionCardComponent
									key={service.id}
									title={service.name}
									description={service.description || undefined}
									aside={
										<>
											<span className={`${block}__price`}>{formatMoney(service.priceCents)}</span>
											<span className={`${block}__duration`}>
												{formatDurationMinutes(service.durationMinutes)}
											</span>
										</>
									}
									selected={service.id === servico}
									onSelect={() => updateSearch({ servico: service.id })}
								/>
							))}
						</div>
					</QueryStateComponent>
				</section>

				<section className={`${block}__panel`}>
					<h2 className={`${block}__subtitle`}>2. Escolha o dia e o horário</h2>

					{!selectedService && (
						<p className={`${block}__text`}>Escolha um serviço para ver os dias com horário livre.</p>
					)}

					{selectedService && (
						<QueryStateComponent
							isLoading={days.isLoading}
							error={days.error}
							isEmpty={(days.data ?? []).length === 0}
							emptyTitle="Sem horários livres nos próximos 14 dias"
							emptyDescription="Tente outro serviço ou fale com a loja pelo WhatsApp."
							skeletonRows={1}
							onRetry={() => void days.refetch()}
						>
							<div className={`${block}__days`} role="group" aria-label="Dias com horário livre">
								{(days.data ?? []).map((day) => (
									<button
										key={day.date}
										type="button"
										className={`${block}__day`}
										aria-pressed={day.date === dia}
										onClick={() => updateSearch({ servico, dia: day.date })}
									>
										<span className={`${block}__day_label`}>{formatShortDate(day.date)}</span>
										<span className={`${block}__day_count`}>
											{day.slots.length} {day.slots.length === 1 ? 'horário' : 'horários'}
										</span>
									</button>
								))}
							</div>
						</QueryStateComponent>
					)}

					{selectedService && selectedDay && (
						<div className={`${block}__slots`} role="group" aria-label="Horários livres">
							{selectedDay.slots.map((slot) => (
								<Button
									key={slot}
									className={`${block}__slot`}
									variant={slot === validStartTime ? 'filled' : 'default'}
									aria-pressed={slot === validStartTime}
									onClick={() => setStartTime(slot)}
								>
									{slot}
								</Button>
							))}
						</div>
					)}

					{selectedService && selectedDay && validStartTime && (
						<BookingConfirmComponent
							slug={slug}
							service={selectedService}
							date={selectedDay.date}
							startTime={validStartTime}
						/>
					)}
				</section>
			</div>
		</div>
	)
}

export const Route = createFileRoute('/loja/_store/servicos/$slug/')({
	validateSearch: (search: Record<string, unknown>): BookingSearch => ({
		servico: typeof search.servico === 'string' ? search.servico : undefined,
		dia: typeof search.dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(search.dia) ? search.dia : undefined,
	}),
	component: BookingPage,
})
