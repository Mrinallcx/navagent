import { LandingSection } from './LandingShell'
import { publicAsset } from './landingAssets'

const LCX_AI = 'https://lcx.ai'

const PRODUCTS = [
	{ label: 'LCX AI Labs', href: `${LCX_AI}/lcx-ai-labs` },
	{ label: 'LCX Chat', href: `${LCX_AI}/lcx-chat` },
	{ label: 'LCX Exchange AI Trading (MCP Server)', href: `${LCX_AI}/lcx-exchange-ai-trading` },
	{ label: 'LCX Liberty DEX', href: `${LCX_AI}/lcx-liberty-dex` },
	{ label: 'LCX Liberty Swap API & TypeScript SDK', href: `${LCX_AI}/lcx-liberty-swap-api` },
	{ label: 'LCX Liberty DEX Agent MCP', href: `${LCX_AI}/lcx-liberty-dex-agent-mcp` },
	{ label: 'LibertyClaws', href: `${LCX_AI}/libertyclaws` },
	{ label: 'PayAgent', href: `${LCX_AI}/payagent` },
	{ label: 'PayAgent Merchant & AI Agent API', href: `${LCX_AI}/payagent-merchant-api` },
] as const

const COMPANY = [
	{ label: 'Fees', href: 'https://lcx.com/en/fee' },
	{ label: 'Documents', href: 'https://lcx.com/en/documents' },
	{ label: 'Brand and Trademarks', href: 'https://lcx.com/en/brand-trademarks' },
	{ label: 'Terms of Service', href: 'https://lcx.com/en/terms-services' },
	{ label: 'Privacy Policy', href: 'https://lcx.com/en/privacy-policy' },
	{ label: 'AML Policy', href: 'https://lcx.com/en/aml-policy' },
	{ label: 'Risk Disclosure', href: 'https://lcx.com/en/risk' },
	{ label: 'Trust & Transparency', href: 'https://lcx.com/en/transparency' },
] as const

const CONTACT = [
	{ label: 'support@lcx.com', href: 'mailto:support@lcx.com' },
	{ label: 'X (Twitter)', href: 'https://x.com/lcx' },
	{ label: 'LinkedIn', href: 'https://www.linkedin.com/company/lcx' },
	{ label: 'Telegram', href: 'https://t.me/JoinLCX' },
	{ label: 'YouTube', href: 'https://www.youtube.com/@LCXcom' },
	{ label: 'Instagram', href: 'https://www.instagram.com/lcx.exchange/' },
	{ label: 'Facebook', href: 'https://www.facebook.com/LCX.exchange/' },
] as const

const COLUMNS = [
	{ title: 'Products', id: 'product-links', links: PRODUCTS },
	{ title: 'Company', id: 'careers', links: COMPANY },
	{ title: 'Get in touch', id: 'faq', links: CONTACT },
] as const

function FooterLink({ href, children }: { href: string; children: string }) {
	const external = href.startsWith('http')
	return (
		<a
			href={href}
			className="lcx-footer-link"
			{...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
		>
			{children}
		</a>
	)
}

export default function LandingFooter() {
	return (
		<LandingSection tone="ink">
			<div className="grid w-full gap-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
				<div>
					<div className="lcx-footer-brand">
						<img
							src={publicAsset('landing/lcx-logo-full.png')}
							alt="LCX"
							width={91}
							height={47}
							className="lcx-footer-logo"
						/>
						<span className="lcx-footer-suffix">| AI Labs</span>
					</div>
					<p className="lcx-intro-card-copy mt-5 max-w-[340px] !text-[rgb(248_241_230_/_0.72)]">
						LCX AI Labs is the AI innovation unit of LCX. Intelligent finance infrastructure for
						humans and agents: AI trading, LCX Liberty DEX, developer infrastructure and PayAgent.
					</p>
				</div>

				<div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
					{COLUMNS.map((col) => (
						<div key={col.title} id={col.id}>
							<p className="lcx-intro-card-num !text-[rgb(248_241_230_/_0.72)]">{col.title}</p>
							<ul className="mt-4 flex flex-col gap-2.5">
								{col.links.map((link) => (
									<li key={link.href}>
										<FooterLink href={link.href}>{link.label}</FooterLink>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>

			<div className="lcx-footer-bottom">
				<p>© {new Date().getFullYear()} LCX Group. All rights reserved.</p>
				<p>
					Made with <span className="lcx-footer-heart">♥</span>
				</p>
			</div>
		</LandingSection>
	)
}
