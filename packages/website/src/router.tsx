import { Suspense, useLayoutEffect } from 'react'
import { Route, Switch, useLocation } from 'wouter'

import HomePage from './pages/home'

function ScrollToTop() {
	const [pathname] = useLocation()
	useLayoutEffect(() => {
		window.scrollTo(0, 0)
	}, [pathname])
	return null
}

function RedirectHome() {
	const [, setLocation] = useLocation()
	useLayoutEffect(() => {
		setLocation('/')
	}, [setLocation])
	return null
}

export default function Router() {
	return (
		<Suspense>
			<ScrollToTop />
			<Switch>
				<Route path="/">
					<HomePage />
				</Route>
				<Route>
					<RedirectHome />
				</Route>
			</Switch>
		</Suspense>
	)
}
