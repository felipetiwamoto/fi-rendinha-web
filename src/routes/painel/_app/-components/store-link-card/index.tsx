import { Button, CopyButton } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { CardComponent } from '../../../../../components/ui/card/index.tsx'
import { buildStoreUrl, formatStoreUrlForDisplay } from '../../../../../utils/format/index.ts'
import './styles.css'
import type { StoreLinkCardComponentProps } from './types.ts'

const block = 'store_link_card_component'

/** O link da vitrine no Início: copiar e abrir sem sair do painel. */
export const StoreLinkCardComponent = ({ publicSlug }: StoreLinkCardComponentProps): JSX.Element => {
	const url = buildStoreUrl(publicSlug)
	const displayUrl = formatStoreUrlForDisplay(url)
	const base = displayUrl.slice(0, displayUrl.length - publicSlug.length)

	return (
		<CardComponent className={block} padding="sm">
			<CardComponent.Header size="sm" title="Seu link" aside={<Link to="/painel/link">Link e QR code</Link>} />
			<p className={`${block}__url`}>
				{base}
				<strong className={`${block}__slug`}>{publicSlug}</strong>
			</p>
			<div className={`${block}__actions`}>
				<CopyButton value={url}>
					{({ copied, copy }) => (
						<Button variant="light" onClick={copy} fullWidth>
							{copied ? 'Link copiado' : 'Copiar link'}
						</Button>
					)}
				</CopyButton>
				<Button variant="default" component="a" href={url} target="_blank" rel="noopener noreferrer" fullWidth>
					Abrir página
				</Button>
			</div>
		</CardComponent>
	)
}
