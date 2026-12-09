import type { JSX } from 'react'
import { formatDateTime } from '../../../utils/format/index.ts'
import './styles.css'
import type { StatusHistoryComponentProps } from './types.ts'

const block = 'status_history_component'

/** Histórico de mudanças: o quê, quem e quando, do mais antigo para o mais novo. */
export const StatusHistoryComponent = ({ events }: StatusHistoryComponentProps): JSX.Element => {
	return (
		<ol className={block}>
			{events.map((event, index) => (
				<li key={`${event.createdAt}-${index}`} className={`${block}__item`}>
					<p className={`${block}__label`}>{event.label}</p>
					<p className={`${block}__meta`}>
						<span>{event.actorName}</span>
						<time className="figure_mono" dateTime={event.createdAt}>
							{formatDateTime(event.createdAt)}
						</time>
					</p>
				</li>
			))}
		</ol>
	)
}
