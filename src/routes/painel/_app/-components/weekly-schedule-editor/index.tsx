import { ActionIcon, Button, TextInput } from '@mantine/core'
import type { JSX } from 'react'
import type { Weekday } from '../../../../../domain/opening-hours/enums.ts'
import {
	WEEKDAY_LABELS,
	WEEKDAY_ORDER,
	isOvernight,
	validateDayIntervals,
} from '../../../../../domain/opening-hours/index.ts'
import type { TimeInterval } from '../../../../../domain/opening-hours/types.ts'
import './styles.css'
import type { WeeklyScheduleEditorComponentProps } from './types.ts'

const block = 'weekly_schedule_editor_component'

/** Sugestão para o primeiro intervalo do dia; os seguintes começam uma hora depois do último. */
const DEFAULT_INTERVAL: TimeInterval = { start: '08:00', end: '12:00' }

const suggestNextInterval = (intervals: TimeInterval[]): TimeInterval => {
	const last = intervals.at(-1)
	if (!last || isOvernight(last)) return DEFAULT_INTERVAL

	const [hours, minutes] = last.end.split(':').map(Number)
	const startHour = Math.min(hours + 1, 22)
	const pad = (value: number): string => String(value).padStart(2, '0')
	return { start: `${pad(startHour)}:${pad(minutes)}`, end: `${pad(Math.min(startHour + 4, 23))}:${pad(minutes)}` }
}

/** Sete seções, uma por dia, cada uma com quantos intervalos a loja quiser. */
export const WeeklyScheduleEditorComponent = ({ value, onChange }: WeeklyScheduleEditorComponentProps): JSX.Element => {
	const updateDay = (weekday: Weekday, intervals: TimeInterval[]): void => {
		onChange({ ...value, [weekday]: intervals })
	}

	const updateInterval = (weekday: Weekday, index: number, interval: TimeInterval): void => {
		updateDay(
			weekday,
			value[weekday].map((current, currentIndex) => (currentIndex === index ? interval : current)),
		)
	}

	return (
		<div className={block}>
			{WEEKDAY_ORDER.map((weekday) => {
				const intervals = value[weekday]
				const error = validateDayIntervals(intervals)
				const dayLabel = WEEKDAY_LABELS[weekday]

				return (
					<section key={weekday} className={`${block}__day`} aria-label={dayLabel}>
						<header className={`${block}__header`}>
							<h3 className={`${block}__title`}>{dayLabel}</h3>
							<ActionIcon
								variant="default"
								size="lg"
								aria-label={`Adicionar intervalo em ${dayLabel.toLowerCase()}`}
								onClick={() => updateDay(weekday, [...intervals, suggestNextInterval(intervals)])}
							>
								+
							</ActionIcon>
						</header>

						{intervals.length === 0 && <p className={`${block}__empty`}>Fechado neste dia</p>}

						<ul className={`${block}__list`}>
							{intervals.map((interval, index) => (
								<li key={index} className={`${block}__item`}>
									<TextInput
										className={`${block}__time`}
										type="time"
										aria-label={`Início do intervalo ${index + 1} de ${dayLabel.toLowerCase()}`}
										value={interval.start}
										onChange={(event) =>
											updateInterval(weekday, index, {
												...interval,
												start: event.currentTarget.value,
											})
										}
									/>
									<span className={`${block}__separator`} aria-hidden="true">
										às
									</span>
									<TextInput
										className={`${block}__time`}
										type="time"
										aria-label={`Término do intervalo ${index + 1} de ${dayLabel.toLowerCase()}`}
										value={interval.end}
										onChange={(event) =>
											updateInterval(weekday, index, {
												...interval,
												end: event.currentTarget.value,
											})
										}
									/>
									<Button
										variant="subtle"
										color="red"
										size="xs"
										onClick={() =>
											updateDay(
												weekday,
												intervals.filter((_, currentIndex) => currentIndex !== index),
											)
										}
									>
										Remover
									</Button>
									{interval.start && interval.end && isOvernight(interval) && (
										<p className={`${block}__hint`}>Termina no dia seguinte</p>
									)}
								</li>
							))}
						</ul>

						{error && (
							<p className={`${block}__error`} role="alert">
								{error}
							</p>
						)}
					</section>
				)
			})}
		</div>
	)
}
