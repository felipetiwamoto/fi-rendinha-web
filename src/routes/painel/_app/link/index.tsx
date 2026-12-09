import { Alert, Button, CopyButton, Skeleton, TextInput } from '@mantine/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMediaQuery } from '@mantine/hooks'
import { createFileRoute } from '@tanstack/react-router'
import { useState, type JSX } from 'react'
import { z } from 'zod'
import { queryKeys } from '../../../../api/query-keys.ts'
import { isServicesFeatureEnabled, myStoreApi } from '../../../../api/stores/index.ts'
import { StoreQrCodeComponent } from '../../../../components/store-qr-code/index.tsx'
import { CardComponent } from '../../../../components/ui/card/index.tsx'
import { InputAddonComponent } from '../../../../components/ui/input-addon/index.tsx'
import { PageHeaderComponent } from '../../../../components/ui/page-header/index.tsx'
import { getAddonWidth } from '../../../../utils/form/index.ts'
import {
	buildStoreServicesUrl,
	buildStoreUrl,
	formatStoreUrlForDisplay,
	slugifyWhileTyping,
} from '../../../../utils/format/index.ts'
import { showSuccessNotification } from '../../../../utils/notifications/index.ts'
import './styles.css'
import type { StoreLinkFormComponentProps, StoreLinkPageProps, StorePageLink } from './types.ts'

const block = 'store_link_page'

const SLUG_MAX_LENGTH = 50

const slugSchema = z
	.string()
	.min(3, 'Use pelo menos 3 caracteres.')
	.max(SLUG_MAX_LENGTH, `Use até ${SLUG_MAX_LENGTH} caracteres.`)
	.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Só letras minúsculas, números e hífen, sem hífen no fim.')

const StoreLinkFormComponent = ({ initial }: StoreLinkFormComponentProps): JSX.Element => {
	const [slug, setSlug] = useState<string>(initial.slug)
	const queryClient = useQueryClient()
	const isNarrow = useMediaQuery('(max-width: 40em)')

	const save = useMutation({
		mutationFn: myStoreApi.updateProfile,
		onSuccess: (saved) => {
			queryClient.setQueryData(queryKeys.storeProfile, saved)
			setSlug(saved.slug)
			showSuccessNotification('Endereço salvo. O QR code antigo continua funcionando.')
		},
	})

	const slugError = slugSchema.safeParse(slug).error?.issues[0]?.message
	const changed = slug !== initial.slug
	const publicSlug = `${slug || initial.slug}-${initial.code}`
	/** No celular o começo do link não cabe dentro do campo: o link inteiro aparece logo abaixo, em "Suas páginas". */
	const menuPrefix = isNarrow ? '/' : `${formatStoreUrlForDisplay(window.location.origin)}/loja/cardapio/`
	const codeSuffix = `-${initial.code}`
	const pages: StorePageLink[] = [
		{ label: 'Cardápio', url: buildStoreUrl(publicSlug) },
		...(isServicesFeatureEnabled ? [{ label: 'Serviços', url: buildStoreServicesUrl(publicSlug) }] : []),
	]

	const submit = (): void => {
		if (slugError || !changed) return

		save.mutate({
			slug,
			name: initial.name,
			phone: initial.phone,
			address: initial.address,
			timezone: initial.timezone,
			location: initial.location,
		})
	}

	return (
		<div className={`${block}__columns`}>
			<form
				className={`${block}__form`}
				noValidate
				onSubmit={(event) => {
					event.preventDefault()
					submit()
				}}
			>
				<CardComponent padding="lg" className={`${block}__card`}>
					<TextInput
						label="Endereço da página"
						description="Só letras minúsculas, números e hífen. O código no fim é só da sua loja e não muda: links e QR codes antigos continuam funcionando."
						inputWrapperOrder={['label', 'input', 'error', 'description']}
						value={slug}
						spellCheck={false}
						autoComplete="off"
						classNames={{ input: `${block}__slug_input` }}
						leftSection={<InputAddonComponent mono>{menuPrefix}</InputAddonComponent>}
						leftSectionWidth={getAddonWidth(menuPrefix)}
						rightSection={<InputAddonComponent mono>{codeSuffix}</InputAddonComponent>}
						rightSectionWidth={getAddonWidth(codeSuffix)}
						error={changed ? slugError : undefined}
						onChange={(event) =>
							setSlug(slugifyWhileTyping(event.currentTarget.value).slice(0, SLUG_MAX_LENGTH))
						}
					/>

					<div className={`${block}__pages`}>
						<p className={`${block}__label`}>Suas páginas</p>
						{pages.map((page) => (
							<div key={page.label} className={`${block}__page_item`}>
								<span className={`${block}__page_label`}>{page.label}</span>
								<span className={`${block}__page_url`}>{formatStoreUrlForDisplay(page.url)}</span>
								<CopyButton value={page.url}>
									{({ copied, copy }) => (
										<Button size="sm" variant="default" onClick={copy} disabled={changed}>
											{copied ? 'Copiado' : 'Copiar'}
										</Button>
									)}
								</CopyButton>
							</div>
						))}
						{changed && <p className={`${block}__hint`}>Salve o endereço novo para copiar os links.</p>}
					</div>

					{save.error && <Alert color="red">{save.error.message}</Alert>}

					<CardComponent.Footer>
						<Button
							variant="default"
							disabled={!changed || save.isPending}
							onClick={() => setSlug(initial.slug)}
						>
							Cancelar
						</Button>
						<Button
							type="submit"
							variant="filled"
							loading={save.isPending}
							disabled={!changed || Boolean(slugError)}
						>
							Salvar endereço
						</Button>
					</CardComponent.Footer>
				</CardComponent>
			</form>

			<aside className={`${block}__aside`}>
				<CardComponent padding="md" className={`${block}__qr`}>
					<CardComponent.Header title="QR code" />
					<StoreQrCodeComponent
						url={buildStoreUrl(initial.publicSlug)}
						fileName={`qrcode-${initial.publicSlug}`}
						title={initial.name}
					/>
					<p className={`${block}__hint`}>
						Imprima e deixe no balcão ou nas mesas: o cliente aponta a câmera e abre o cardápio.
					</p>
				</CardComponent>

				<CardComponent className={`${block}__share`}>
					<div className={`${block}__share_image`}>
						<span className={`${block}__share_domain`}>
							{formatStoreUrlForDisplay(window.location.origin)}
						</span>
						<span className={`${block}__share_name`}>{initial.name}</span>
					</div>
					<div className={`${block}__share_content`}>
						<span className={`${block}__label`}>Como o link aparece ao compartilhar</span>
						<span className={`${block}__hint`}>
							A imagem é gerada com o nome da loja. Você não precisa enviar nenhuma foto.
						</span>
					</div>
				</CardComponent>
			</aside>
		</div>
	)
}

const StoreLinkPage = (_props: StoreLinkPageProps): JSX.Element => {
	const profile = useQuery({ queryKey: queryKeys.storeProfile, queryFn: myStoreApi.getProfile })

	return (
		<>
			<PageHeaderComponent
				title="Link e QR code"
				description="O mesmo endereço abre o seu cardápio e a sua página de serviços. Divulgue onde quiser."
			/>
			{profile.error && <Alert color="red">{profile.error.message}</Alert>}
			{profile.isLoading && <Skeleton height={420} radius="lg" />}
			{profile.data && <StoreLinkFormComponent key={profile.data.id} initial={profile.data} />}
		</>
	)
}

export const Route = createFileRoute('/painel/_app/link/')({ component: StoreLinkPage })
