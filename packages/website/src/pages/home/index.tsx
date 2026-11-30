import { useEffect } from 'react'

import LandingFooter from './LandingFooter'
import LandingHero from './LandingHero'
import LandingIntro from './LandingIntro'
import LandingNav from './LandingNav'

export default function HomePage() {
	useEffect(() => {
		document.title = 'Nav Agent — An AI agent that lives in your webpage'
	}, [])

	return (
		<div className="min-h-screen bg-white">
			<LandingNav />
			<LandingHero />
			<LandingIntro />
			<LandingFooter />
		</div>
	)
}
