import { useLanguage } from '../../i18n/context'
import NavAgentDemoCard from './NavAgentDemoCard'

export default function LandingHero() {
	const { isZh } = useLanguage()

	return (
		<section className="lcx-hero" aria-labelledby="landing-hero-heading">
			<div className="lcx-hero-container">
				<div className="lcx-hero-content">
					<div className="lcx-hero-text-wrapper">
						<div className="lcx-hero-stack">
							<div className="lcx-hero-badge-dark">
								<span className="lcx-hero-diamond" aria-hidden />
								<span className="lcx-hero-badge-text">
									{isZh ? '为快节奏团队打造的 AI 工作区' : 'The AI workspace for teams that move'}
								</span>
							</div>

							<h1 id="landing-hero-heading" className="lcx-hero-headline">
								{isZh ? (
									<>让复杂工作变得轻松自动化。</>
								) : (
									<>Turn Complex Work into Effortless Automation.</>
								)}
							</h1>

							<p className="lcx-hero-subcopy">
								{isZh
									? 'Nav Agent 住在你的网页里：理解任务、跟随工作流，并把控制权留在你手上。'
									: 'Nav Agent lives in your webpage. It understands the task, follows your workflow, and keeps you in control.'}
							</p>

							<div id="chat" className="lcx-hero-demo" style={{ scrollMarginTop: 132 }}>
								<NavAgentDemoCard />
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
