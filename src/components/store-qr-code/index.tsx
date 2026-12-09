import { Button } from '@mantine/core'
import { QRCodeCanvas } from 'qrcode.react'
import { useRef, type JSX } from 'react'
import './styles.css'
import type { StoreQrCodeComponentProps } from './types.ts'

const block = 'store_qr_code_component'

/** Desenhado grande para sair nítido impresso; a tela mostra reduzido. */
const PRINT_SIZE_PX = 1024
const DISPLAY_SIZE_PX = 200

/** QR code do link da loja, para baixar ou imprimir e deixar na mesa como cardápio digital. */
export const StoreQrCodeComponent = ({ url, fileName, title }: StoreQrCodeComponentProps): JSX.Element => {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	const getImage = (): string | null => {
		return canvasRef.current?.toDataURL('image/png') ?? null
	}

	const download = (): void => {
		const image = getImage()
		if (!image) return

		const link = document.createElement('a')
		link.href = image
		link.download = `${fileName}.png`
		link.click()
	}

	/** Uma folha só com o nome da loja e o QR code, do tamanho certo para o balcão. */
	const print = (): void => {
		const image = getImage()
		const printWindow = window.open('', '_blank', 'width=600,height=760')
		if (!image || !printWindow) return

		const heading = printWindow.document.createElement('h1')
		heading.textContent = title
		heading.style.cssText = 'font: 600 28px sans-serif; text-align: center; margin: 48px 0 24px'

		const picture = printWindow.document.createElement('img')
		picture.src = image
		picture.alt = `QR code de ${url}`
		picture.style.cssText = 'display: block; width: 360px; margin: 0 auto'

		const caption = printWindow.document.createElement('p')
		caption.textContent = 'Aponte a câmera do celular para ver o cardápio'
		caption.style.cssText = 'font: 16px sans-serif; text-align: center; margin-top: 24px'

		printWindow.document.title = title
		printWindow.document.body.append(heading, picture, caption)
		picture.onload = () => {
			printWindow.focus()
			printWindow.print()
		}
	}

	return (
		<div className={block}>
			<div className={`${block}__frame`}>
				<QRCodeCanvas
					ref={canvasRef}
					className={`${block}__image`}
					value={url}
					size={PRINT_SIZE_PX}
					marginSize={1}
					level="M"
					title={`QR code de ${url}`}
					// o canvas tem 1024 px para imprimir nítido; na tela aparece reduzido
					style={{ width: DISPLAY_SIZE_PX, height: DISPLAY_SIZE_PX }}
				/>
			</div>
			<div className={`${block}__actions`}>
				<Button variant="light" onClick={download} fullWidth>
					Baixar imagem
				</Button>
				<Button variant="default" onClick={print} fullWidth>
					Imprimir
				</Button>
			</div>
		</div>
	)
}
