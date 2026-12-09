import { Button } from '@mantine/core'
import { Link } from '@tanstack/react-router'
import type { JSX } from 'react'
import { AuthCardLayoutComponent } from '../auth/auth-card-layout/index.tsx'
import type { NotFoundComponentProps } from './types.ts'

const block = 'not_found_component'

export const NotFoundComponent = (_props: NotFoundComponentProps): JSX.Element => {
	return (
		<AuthCardLayoutComponent>
			<div className={block}>
				<h1>Página não encontrada</h1>
				<p>O endereço pode ter mudado ou a loja não existe mais.</p>
				<Button mt="lg" renderRoot={(props) => <Link to="/" {...props} />}>
					Voltar ao início
				</Button>
			</div>
		</AuthCardLayoutComponent>
	)
}
