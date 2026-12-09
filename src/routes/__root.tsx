import type { QueryClient } from '@tanstack/react-query'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import type { JSX } from 'react'
import { NotFoundComponent } from '../components/not-found/index.tsx'

type RouterContext = {
	queryClient: QueryClient
}

const RootLayout = (): JSX.Element => {
	return <Outlet />
}

export const Route = createRootRouteWithContext<RouterContext>()({
	component: RootLayout,
	notFoundComponent: () => <NotFoundComponent />,
})
