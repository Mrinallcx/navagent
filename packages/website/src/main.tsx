import { createRoot } from 'react-dom/client'
import { Router } from 'wouter'

import { LanguageProvider } from './i18n/context'
import { default as PagesRouter } from './router'

import './index.css'

// Redirect legacy hash routes to clean paths
const { hash } = window.location
if (hash.length > 1 && hash.includes('/')) {
	const path = hash.replace(/^#\/?/, '/')
	const base = import.meta.env.BASE_URL.replace(/\/$/, '')
	history.replaceState(null, '', `${base}${path}`)
}

const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

createRoot(document.getElementById('root')!).render(
	<LanguageProvider>
		<Router base={routerBase}>
			<PagesRouter />
		</Router>
	</LanguageProvider>
)
