export default function Footer() {
	return (
		<footer className="border-t border-[#e8efff] bg-white" role="contentinfo">
			<div className="mx-auto max-w-7xl px-6 py-6 text-center text-sm text-gray-600">
				© {new Date().getFullYear()} LCX Group. All rights reserved.
			</div>
		</footer>
	)
}
