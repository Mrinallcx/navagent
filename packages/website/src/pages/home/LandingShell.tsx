import type { ReactNode } from 'react'

export function LandingBadge({ children }: { children: ReactNode }) {
	return (
		<div className="lcx-badge-light">
			<span className="lcx-hero-diamond" aria-hidden />
			<span className="lcx-badge-light-text">{children}</span>
		</div>
	)
}

export function LandingSection({
	id,
	tone = 'mist',
	children,
}: {
	id?: string
	tone?: 'mist' | 'white' | 'ink'
	children: ReactNode
}) {
	const toneClass =
		tone === 'white' ? 'lcx-section--white' : tone === 'ink' ? 'lcx-section--ink' : ''

	return (
		<section id={id} className={`lcx-section ${toneClass}`.trim()} style={{ scrollMarginTop: 116 }}>
			<div className="lcx-rail">{children}</div>
		</section>
	)
}

export function LandingHead({
	badge,
	title,
	copy,
	align = 'center',
}: {
	badge?: string
	title: ReactNode
	copy?: ReactNode
	align?: 'center' | 'left'
}) {
	return (
		<div className={`lcx-section-head${align === 'left' ? ' lcx-section-head--left' : ''}`}>
			{badge ? <LandingBadge>{badge}</LandingBadge> : null}
			<h2 className="lcx-section-title">{title}</h2>
			{copy ? <p className="lcx-section-copy">{copy}</p> : null}
		</div>
	)
}
