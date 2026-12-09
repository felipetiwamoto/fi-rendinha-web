import type { JSX } from 'react'
import { IconComponent } from '../../../components/ui/icon/index.tsx'
import { StoreMarkComponent } from '../../../components/ui/store-mark/index.tsx'
import { formatMoney } from '../../../domain/money/index.ts'
import './styles.css'
import type { DevicePreviewComponentProps } from './types.ts'

const block = 'device_preview_component'

/**
 * A vitrine de uma loja de exemplo desenhada num notebook e num celular: mostra que o cliente
 * abre o mesmo link em qualquer tela. Tudo é decorativo; o rótulo do conjunto diz o que é.
 */
export const DevicePreviewComponent = ({ storeName, items }: DevicePreviewComponentProps): JSX.Element => {
	const renderItems = (limit: number): JSX.Element[] => {
		return items.slice(0, limit).map((item) => (
			<span key={item.name} className={`${block}__item`}>
				<span className={`${block}__item_content`}>
					<span className={`${block}__item_name`}>{item.name}</span>
					<span className={`${block}__item_description`}>{item.description}</span>
					<span className={`${block}__item_price`}>{formatMoney(item.priceCents)}</span>
				</span>
				<span className={`${block}__item_add`}>
					<IconComponent name="plus" size={12} />
				</span>
			</span>
		))
	}

	const renderStoreHeader = (): JSX.Element => {
		return (
			<span className={`${block}__store`}>
				<StoreMarkComponent name={storeName} size="xs" />
				<span className={`${block}__store_name`}>{storeName}</span>
				<span className={`${block}__store_status`}>Aberta agora</span>
			</span>
		)
	}

	return (
		<div className={block} role="img" aria-label={`A vitrine da ${storeName} no notebook e no celular`}>
			<div className={`${block}__laptop`}>
				<div className={`${block}__laptop_screen`}>
					<div className={`${block}__screen`}>
						{renderStoreHeader()}
						<span className={`${block}__grid`}>{renderItems(4)}</span>
					</div>
				</div>
				<div className={`${block}__laptop_base`}>
					<span className={`${block}__laptop_notch`} />
				</div>
			</div>
			<div className={`${block}__phone`}>
				<div className={`${block}__screen ${block}__screen--phone`}>
					{renderStoreHeader()}
					<span className={`${block}__list`}>{renderItems(3)}</span>
					<span className={`${block}__cart_bar`}>Ver carrinho</span>
				</div>
			</div>
		</div>
	)
}
