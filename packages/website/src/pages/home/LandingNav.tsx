import { Link } from 'wouter'

import { Marquee } from '../../components/ui/marquee'
import { publicAsset } from './landingAssets'

const NAV_LINKS = [
	{ label: 'Why Nav?', hash: 'why-nav' },
	{ label: 'Use Case', hash: 'use-case' },
	{ label: 'FAQ', hash: 'faq' },
] as const

function SiteLogo() {
	return (
		<Link href="/" className="lcx-landing-logo" aria-label="LCX AI Labs home">
			<span className="lcx-landing-logo-inner">
				<img
					src={publicAsset('landing/lcx-logo.png')}
					alt=""
					aria-hidden
					className="lcx-landing-logo-mark"
					width={40}
					height={40}
				/>
				<img
					src={publicAsset('landing/lcx-logo-full.png')}
					alt="LCX"
					className="lcx-landing-logo-full"
					width={91}
					height={47}
				/>
			</span>
			<span className="lcx-landing-logo-suffix">| AI Labs</span>
		</Link>
	)
}

export default function LandingNav() {
	const scrollToSection = (hash: string) => {
		document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		window.history.replaceState(null, '', `#${hash}`)
	}

	return (
		<header className="lcx-landing-nav sticky top-0 z-50">
			<Marquee pauseOnHover repeat={8} className="lcx-ticker p-0">
				<span className="lcx-ticker-item">
					Meet Nav Agent · Developed by Liberty Labs for the LCX Group
				</span>
			</Marquee>
			<div className="lcx-landing-nav-bar">
				<SiteLogo />

				<nav className="lcx-landing-nav-links">
					{NAV_LINKS.map(({ label, hash }) => (
						<button
							key={hash}
							type="button"
							onClick={() => scrollToSection(hash)}
							className="lcx-landing-nav-link"
						>
							{label}
						</button>
					))}
				</nav>

				<button
					type="button"
					onClick={() => scrollToSection('chat')}
					className="lcx-hero-cta lcx-hero-cta--dark hidden sm:inline-flex"
				>
					Chat LCX
					<span className="lcx-hero-cta-marker" aria-hidden />
				</button>
			</div>
		</header>
	)
}
