import { Button, CopyButton, Group } from '@mantine/core'
import { QRCodeCanvas } from 'qrcode.react'
import { useRef, type JSX } from 'react'
import './styles.css'
import type { StoreQrCodeComponentProps } from './types.ts'

const block = 'store_qr_code_component'

/** Desenhado grande para sair nítido impresso; a tela mostra reduzido. */
const PRINT_SIZE_PX = 1024
const DISPLAY_SIZE_PX = 168

/** QR code do link da loja, para imprimir e deixar na mesa como cardápio digital. */
export const StoreQrCodeComponent = ({ url, fileName }: StoreQrCodeComponentProps): JSX.Element => {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	const download = (): void => {
		const canvas = canvasRef.current
		if (!canvas) return

		const link = document.createElement('a')
		link.href = canvas.toDataURL('image/png')
		link.download = `${fileName}.png`
		link.click()
	}

	return (
		<div className={block}>
			<QRCodeCanvas
				ref={canvasRef}
				className={`${block}__image`}
				value={url}
				size={PRINT_SIZE_PX}
				marginSize={2}
				level="M"
				title={`QR code de ${url}`}
				// o canvas tem 1024 px para imprimir nítido; na tela aparece reduzido
				style={{ width: DISPLAY_SIZE_PX, height: DISPLAY_SIZE_PX }}
			/>
			<div className={`${block}__content`}>
				<a className={`${block}__link`} href={url} target="_blank" rel="noopener noreferrer">
					{url}
				</a>
				<Group gap="xs">
					<CopyButton value={url}>
						{({ copied, copy }) => (
							<Button variant="default" size="xs" onClick={copy}>
								{copied ? 'Link copiado' : 'Copiar link'}
							</Button>
						)}
					</CopyButton>
					<Button variant="default" size="xs" onClick={download}>
						Baixar QR code
					</Button>
				</Group>
			</div>
		</div>
	)
}
