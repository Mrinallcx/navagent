import LandingCardSection from './LandingCardSection'
import { publicAsset } from './landingAssets'

const WHY_CARDS = [
	{
		num: '/01',
		kicker: 'Zero Infrastructure',
		title: 'Automation, without the setup.',
		copy: 'Skip the servers, Python scripts, and headless browsers. Add a single script tag and your agent is ready to work.',
		image: publicAsset('landing/zero-infrastructure-wide.jpg'),
		plain: true,
	},
	{
		num: '/02',
		kicker: 'Privacy by Default',
		title: 'Private by design, always.',
		copy: 'Everything runs right in the browser, so your data stays on your side and fully under your control.',
		image: publicAsset('landing/privacy-by-default.jpg'),
		plain: true,
	},
	{
		num: '/03',
		kicker: 'Human-in-the-Loop',
		title: 'Smart actions, without the guesswork.',
		copy: 'A built-in panel lets the agent check with you before acting, so every step stays clear, collaborative, and intentional.',
		image: publicAsset('landing/human-in-the-loop.jpg'),
		plain: true,
	},
] as const

const HOW_CARDS = [
	{
		num: '/01',
		kicker: 'Find Anything',
		title: 'Navigation, without the searching.',
		copy: 'No more hunting through menus and pages. Just ask, and the agent takes you exactly where you need to be.',
		image: publicAsset('landing/find-anything.jpg'),
		plain: true,
	},
	{
		num: '/02',
		kicker: 'Fill Anything',
		title: 'Forms, without the frustration.',
		copy: 'From sign-ups to applications, the agent fills every field for you and checks before it submits.',
		image: publicAsset('landing/fill-anything.jpg'),
		plain: true,
	},
	{
		num: '/03',
		kicker: 'Do Anything',
		title: 'Complex tasks, in one sentence.',
		copy: 'Multi-step work that takes dozens of clicks gets done from a single request, while you stay in control.',
		image: publicAsset('landing/do-anything.jpg'),
		plain: true,
	},
] as const

export default function LandingIntro() {
	return (
		<>
			<LandingCardSection
				id="why-nav"
				badge="Why Nav Agent?"
				title="An AI agent that lives in your webpage."
				cards={WHY_CARDS}
			/>
			<LandingCardSection
				id="use-case"
				tone="white"
				badge="Use case"
				title="Say it once. Consider it done."
				cards={HOW_CARDS}
			/>
		</>
	)
}
