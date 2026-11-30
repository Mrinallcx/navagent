const KEEP_IDS = [
	'page-agent-runtime_agent-panel',
	'page-agent-runtime_simulator-mask',
	'playwright-highlight-container',
] as const

const SOFT_NAV_KEY = '__pageAgentSoftNav'

interface AgentLike {
	disposed: boolean
	panel?: { wrapper: HTMLElement; show: () => void }
}

interface NavigateEventLike extends Event {
	canIntercept: boolean
	hashChange: boolean
	downloadRequest: string | null
	formData?: FormData | null
	navigationType: string
	destination: { url: string; sameDocument: boolean }
	intercept: (options: { handler: () => Promise<void> }) => void
}

function sameOriginUrl(href: string): URL | null {
	try {
		const url = new URL(href, location.href)
		if (url.origin !== location.origin) return null
		if (url.protocol === 'javascript:' || url.protocol === 'mailto:' || url.protocol === 'tel:') {
			return null
		}
		return url
	} catch {
		return null
	}
}

function isHashOnlyChange(url: URL): boolean {
	return url.pathname === location.pathname && url.search === location.search
}

function collectRuntimeNodes(known: Set<HTMLElement>): HTMLElement[] {
	for (const id of KEEP_IDS) {
		const el = document.getElementById(id)
		if (el instanceof HTMLElement) known.add(el)
	}
	return [...known]
}

async function replaceBodyFrom(url: string, known: Set<HTMLElement>): Promise<void> {
	const response = await fetch(url, {
		credentials: 'same-origin',
		headers: { Accept: 'text/html' },
	})
	if (!response.ok) {
		throw new Error(`Failed to load ${url} (${response.status})`)
	}

	const html = await response.text()
	const doc = new DOMParser().parseFromString(html, 'text/html')
	const kept = collectRuntimeNodes(known)

	document.title = doc.title

	for (const link of doc.head.querySelectorAll('link[rel="stylesheet"]')) {
		const href = (link as HTMLLinkElement).href
		if (!href) continue
		const alreadyLoaded = [...document.head.querySelectorAll('link[rel="stylesheet"]')].some(
			(node) => (node as HTMLLinkElement).href === href
		)
		if (alreadyLoaded) continue
		const clone = document.createElement('link')
		clone.rel = 'stylesheet'
		clone.href = href
		document.head.appendChild(clone)
	}

	const imported: Node[] = []
	for (const child of Array.from(doc.body.childNodes)) {
		if (child.nodeName === 'SCRIPT') continue
		imported.push(document.importNode(child, true))
	}

	document.body.replaceChildren(...imported)
	for (const el of kept) {
		document.body.appendChild(el)
	}
}

function setPendingNav(promise: Promise<void> | null) {
	;(window as Window & { [SOFT_NAV_KEY]?: Promise<void> })[SOFT_NAV_KEY] = promise ?? undefined
}

/**
 * Keep the in-page agent alive across same-origin navigations.
 * Full document loads destroy the JS runtime; we intercept those clicks and
 * swap the document body instead, preserving the panel.
 */
export function installKeepAlive(agent: AgentLike): () => void {
	const knownNodes = new Set<HTMLElement>()
	let inFlight: Promise<void> | null = null

	collectRuntimeNodes(knownNodes)

	function beginSoftNav(url: string, push: boolean): Promise<void> {
		if (inFlight) return inFlight

		const previous = location.href
		const run = (async () => {
			if (push && previous !== url) {
				history.pushState({}, '', url)
			}
			try {
				await replaceBodyFrom(url, knownNodes)
				agent.panel?.show()
			} catch (error) {
				if (push && location.href !== previous) {
					history.replaceState({}, '', previous)
				}
				throw error
			}
		})()

		inFlight = run
		setPendingNav(run)
		return run.finally(() => {
			inFlight = null
			setPendingNav(null)
		})
	}

	function fallbackToFullNav(url: string, error: unknown) {
		console.warn(
			'[PageAgent] Same-origin keep-alive failed, falling back to full navigation',
			error
		)
		location.assign(url)
	}

	const onClick = (event: MouseEvent) => {
		if (agent.disposed || event.defaultPrevented) return
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return
		}

		const target = event.target
		if (!(target instanceof Element)) return
		if (target.closest('[data-page-agent-ignore]')) return

		const anchor = target.closest('a[href]')
		if (!(anchor instanceof HTMLAnchorElement)) return
		if (anchor.target && anchor.target !== '_self') return
		if (anchor.hasAttribute('download')) return

		const url = sameOriginUrl(anchor.href)
		if (!url || isHashOnlyChange(url) || url.href === location.href) return

		event.preventDefault()
		event.stopImmediatePropagation()

		void beginSoftNav(url.href, true).catch((error) => fallbackToFullNav(url.href, error))
	}

	const onPopState = () => {
		if (agent.disposed) return
		void beginSoftNav(location.href, false).catch((error) => {
			console.warn('[PageAgent] Keep-alive restore on back/forward failed', error)
		})
	}

	const onSubmit = (event: Event) => {
		if (agent.disposed) return
		const form = event.target
		if (!(form instanceof HTMLFormElement)) return
		if (form.target && form.target !== '_self') return
		if (form.method.toLowerCase() !== 'get') return

		const action = sameOriginUrl(form.action || location.href)
		if (!action) return

		event.preventDefault()
		event.stopImmediatePropagation()
		const next = new URL(action.href)
		new FormData(form).forEach((value, key) => {
			if (typeof value === 'string') next.searchParams.append(key, value)
		})
		void beginSoftNav(next.href, true).catch((error) => fallbackToFullNav(next.href, error))
	}

	const onNavigate = (event: NavigateEventLike) => {
		if (agent.disposed) return
		if (!event.canIntercept || event.hashChange || event.downloadRequest) return
		if (event.formData) return
		if (event.navigationType === 'reload') return
		// Same-document (pushState / SPA routers) already keeps this JS context.
		if (event.destination.sameDocument) return

		const dest = sameOriginUrl(event.destination.url)
		if (!dest) return

		const pending = beginSoftNav(dest.href, false)
		event.intercept({
			handler: async () => {
				try {
					await pending
				} catch (error) {
					fallbackToFullNav(dest.href, error)
				}
			},
		})
	}

	const observer = new MutationObserver(() => {
		if (agent.disposed) return
		collectRuntimeNodes(knownNodes)
		let restored = false
		for (const el of knownNodes) {
			if (!el.isConnected) {
				document.body.appendChild(el)
				restored = true
			}
		}
		if (restored) agent.panel?.show()
	})

	document.addEventListener('click', onClick, true)
	document.addEventListener('submit', onSubmit, true)
	observer.observe(document.documentElement, { childList: true, subtree: true })

	const navigation = (window as Window & { navigation?: EventTarget }).navigation
	if (navigation && typeof navigation.addEventListener === 'function') {
		navigation.addEventListener('navigate', onNavigate as EventListener)
	} else {
		window.addEventListener('popstate', onPopState)
	}

	return () => {
		document.removeEventListener('click', onClick, true)
		document.removeEventListener('submit', onSubmit, true)
		window.removeEventListener('popstate', onPopState)
		navigation?.removeEventListener('navigate', onNavigate as EventListener)
		observer.disconnect()
		setPendingNav(null)
	}
}
