import type { JSX } from 'react'
import { formatHistoryTime } from '../../../utils/format/index.ts'
import './styles.css'
import type { StatusHistoryComponentProps } from './types.ts'

const block = 'status_history_component'

/** Histórico de mudanças, do mais novo para o mais antigo: a hora e o que aconteceu. */
export const StatusHistoryComponent = ({ events }: StatusHistoryComponentProps): JSX.Element => {
	const newestFirst = [...events].reverse()

	return (
		<ol className={block}>
			{newestFirst.map((event, index) => (
				<li key={`${event.createdAt}-${index}`} className={`${block}__item`}>
					<time className={`${block}__time`} dateTime={event.createdAt}>
						{formatHistoryTime(event.createdAt)}
					</time>
					<span className={`${block}__text`}>
						{event.label}
						{event.actorName && <span className={`${block}__actor`}> · {event.actorName}</span>}
					</span>
				</li>
			))}
		</ol>
	)
}
