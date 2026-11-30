import { LandingBadge, LandingSection } from './LandingShell'

export interface LandingCard {
	num: string
	kicker: string
	title: string
	copy: string
	image: string
	plain?: boolean
}

export default function LandingCardSection({
	id,
	tone = 'mist',
	badge,
	title,
	cards,
}: {
	id?: string
	tone?: 'mist' | 'white'
	badge: string
	title: string
	cards: readonly LandingCard[]
}) {
	return (
		<LandingSection id={id} tone={tone}>
			<div className="lcx-section-head">
				<LandingBadge>{badge}</LandingBadge>
				<h2 className="lcx-section-title">{title}</h2>
			</div>

			<div className="lcx-intro-cards">
				{cards.map((card) => (
					<article key={card.num} className="lcx-intro-card">
						<div className="lcx-intro-card-top">
							<span className="lcx-intro-card-diamond" aria-hidden />
							<span className="lcx-intro-card-num">{card.num}</span>
						</div>
						<div
							className={`lcx-intro-card-image${card.plain ? ' lcx-intro-card-image--plain' : ''}`}
						>
							<img src={card.image} alt="" />
						</div>
						<div className="lcx-intro-card-body">
							<p className="lcx-intro-card-num">{card.kicker}</p>
							<h3 className="lcx-intro-card-title">{card.title}</h3>
							<p className="lcx-intro-card-copy">{card.copy}</p>
						</div>
					</article>
				))}
			</div>
		</LandingSection>
	)
}
