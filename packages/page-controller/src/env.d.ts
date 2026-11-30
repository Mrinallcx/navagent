/// <reference types="vite/client" />

declare global {
	interface Window {
		__pageAgentSoftNav?: Promise<void>
	}
}

declare module '*.module.css' {
	const classes: Record<string, string>
	export default classes
}

export {}
