import { Link } from 'wouter'

import { publicAsset } from '@/pages/home/landingAssets'

export default function Header() {
	return (
		<header
			className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e8efff]"
			role="banner"
		>
			<div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
				<Link href="/" className="flex items-center gap-2" aria-label="LCX AI Labs home">
					<img src={publicAsset('landing/lcx-logo.png')} alt="" width={32} height={32} />
					<span className="text-base font-semibold text-[#0f172a]">Nav Agent</span>
				</Link>
			</div>
		</header>
	)
}
