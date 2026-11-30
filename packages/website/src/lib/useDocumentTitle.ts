import { useEffect } from 'react'

const DEFAULT_TITLE = 'Nav Agent — An AI agent that lives in your webpage'

export function useDocumentTitle(title?: string) {
	useEffect(() => {
		document.title = title ? `${title} — Nav Agent` : DEFAULT_TITLE
	}, [title])
}
