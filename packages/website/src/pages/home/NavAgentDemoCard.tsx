import type { PageAgent as Agent } from 'page-agent'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'wouter'

import { CDN_DEMO_URL } from '../../constants'
import { useLanguage } from '../../i18n/context'

let agentModule: Promise<typeof import('page-agent')> | null = null

function buildBookmarkletHref(isZh: boolean) {
	const locale = isZh ? 'zh-CN' : 'en-US'
	const demoUrl = `${window.location.origin}${CDN_DEMO_URL}`

	return encodeURI(
		`javascript:(function(){var s=document.createElement('script');s.src=\`${demoUrl}?lang=${locale}&t=\${Math.random()}\`;s.type="text/javascript";s.onload=()=>console.log('Nav Agent loaded');document.body.appendChild(s);})();`
	)
}

function BookmarkletDragButton({ href, label }: { href: string; label: string }) {
	// React blocks javascript: URLs on href; set on the DOM node for bookmarklet drag-and-drop.
	const anchorRef = useRef<HTMLAnchorElement>(null)
	useEffect(() => {
		anchorRef.current?.setAttribute('href', href)
	}, [href])

	return (
		<a
			ref={anchorRef}
			href="#"
			draggable
			onClick={(e) => e.preventDefault()}
			title="Drag me to your bookmarks bar!"
			className="lcx-landing-tab group inline-flex cursor-grab items-center gap-2 border-2 border-dashed border-[#1a56ff]/35 bg-white px-4 py-2.5 text-[#0f172a] transition hover:border-[#1a56ff] hover:bg-[#f5f8ff] active:cursor-grabbing"
			style={{ borderRadius: 0 }}
		>
			<span>{label}</span>
			<span
				className="h-2 w-2 shrink-0 bg-[#1a56ff] transition group-hover:bg-[#143fcc]"
				aria-hidden
			/>
		</a>
	)
}

const stepLabel = 'lcx-landing-tab text-[12px] tracking-[0.06em] text-[#64748b]'
const stepBody = 'lcx-landing-ui mt-1 text-sm leading-snug text-[#0f172a]'
const tabBase =
	'lcx-landing-tab flex-1 border-r border-[#eef2ff] px-3 py-2.5 transition-colors last:border-r-0'

interface NavAgentDemoCardProps {
	className?: string
}

export default function NavAgentDemoCard({ className = '' }: NavAgentDemoCardProps) {
	const { language, isZh } = useLanguage()

	const defaultTask = isZh
		? '滚动到 Why Nav Agent 区块，总结三张卡片的要点'
		: 'Scroll to Why Nav Agent and summarize the three cards'

	const [task, setTask] = useState(() => defaultTask)
	const [prevDefaultTask, setPrevDefaultTask] = useState(defaultTask)
	if (prevDefaultTask !== defaultTask) {
		setPrevDefaultTask(defaultTask)
		setTask(defaultTask)
	}

	const [params] = useSearchParams()
	const [activeTab, setActiveTab] = useState<'try' | 'other'>(
		params.has('try_other') ? 'other' : 'try'
	)

	const [ready, setReady] = useState(false)
	useEffect(() => {
		agentModule ??= import('page-agent')
		agentModule.then(() => setReady(true))
	}, [])

	const handleExecute = async () => {
		if (!task.trim() || !ready || !agentModule) return

		const { PageAgent } = await agentModule
		const win = window as Window & { navAgent?: Agent & { disposed?: boolean } }

		if (!win.navAgent || win.navAgent.disposed) {
			win.navAgent = new PageAgent({
				interactiveBlacklist: [document.getElementById('root')!],
				language,
				instructions: {
					system: 'You are Nav Agent, a helpful assistant on this LCX webpage.',
					getPageInstructions: () => 'This is the Nav Agent landing page.',
				},
				model: import.meta.env.LLM_MODEL_NAME,
				baseURL: import.meta.env.LLM_BASE_URL,
				apiKey: import.meta.env.LLM_API_KEY,
			})
		}

		await win.navAgent.execute(task)
	}

	const bookmarkletHref = useMemo(() => buildBookmarkletHref(isZh), [isZh])

	return (
		<div
			className={`lcx-landing-ui overflow-hidden border border-[#eef2ff] bg-white text-left text-[#0f172a] ${className}`}
			style={{ borderRadius: 0 }}
		>
			<div className="flex border-b border-[#eef2ff] bg-[#f5f8ff]">
				<button
					type="button"
					onClick={() => setActiveTab('try')}
					className={`${tabBase} ${
						activeTab === 'try'
							? 'bg-white text-[#0f172a] shadow-[inset_0_-2px_0_0_#1a56ff]'
							: 'text-[#64748b] hover:bg-white/70 hover:text-[#0f172a]'
					}`}
				>
					{isZh ? '立即尝试' : 'Try It Now'}
				</button>
				<button
					type="button"
					onClick={() => setActiveTab('other')}
					className={`${tabBase} ${
						activeTab === 'other'
							? 'bg-white text-[#0f172a] shadow-[inset_0_-2px_0_0_#1a56ff]'
							: 'text-[#64748b] hover:bg-white/70 hover:text-[#0f172a]'
					}`}
				>
					{isZh ? '其他网页尝试' : 'Try on Other Sites'}
				</button>
			</div>

			<div className="p-4">
				{activeTab === 'try' && (
					<div className="relative flex border border-[#eef2ff] bg-white">
						<input
							value={task}
							onChange={(e) => setTask(e.target.value)}
							placeholder={
								isZh ? '输入您想要 AI 执行的任务...' : 'Describe what you want AI to do...'
							}
							className="mb-0 min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 pr-2 text-sm leading-snug text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
							style={{ borderRadius: 0 }}
							data-page-agent-not-interactive
						/>
						<button
							type="button"
							onClick={handleExecute}
							disabled={!ready}
							className="lcx-landing-tab m-1 shrink-0 border border-transparent bg-[#0f172a] px-4 py-2 text-white transition hover:bg-[#1a56ff] disabled:cursor-not-allowed disabled:opacity-50"
							style={{ borderRadius: 0 }}
							data-page-agent-not-interactive
						>
							{ready ? (isZh ? '执行' : 'Run') : isZh ? '准备中...' : 'Preparing...'}
						</button>
					</div>
				)}

				{activeTab === 'other' && (
					<div className="border border-[#eef2ff] bg-white">
						<div className="border-b border-[#eef2ff] p-4">
							<div className="flex items-start gap-2.5">
								<span className="mt-1.5 h-2 w-2 shrink-0 bg-[#1a56ff]" aria-hidden />
								<div className="min-w-0 flex-1">
									<p className={stepLabel}>{isZh ? '步骤 1' : 'Step 1'}</p>
									<p className={stepBody}>
										{isZh
											? '将下方按钮拖到浏览器收藏夹栏'
											: 'Drag the button below to your bookmarks bar'}
									</p>
								</div>
							</div>
							<div className="mt-4 flex justify-center border border-[#eef2ff] bg-[#f5f8ff] px-3 py-5">
								<BookmarkletDragButton href={bookmarkletHref} label="Nav Agent" />
							</div>
						</div>

						<div className="p-4">
							<div className="flex items-start gap-2.5">
								<span className="mt-1.5 h-2 w-2 shrink-0 bg-[#1a56ff]" aria-hidden />
								<div>
									<p className={stepLabel}>{isZh ? '步骤 2' : 'Step 2'}</p>
									<p className={stepBody}>
										{isZh
											? '在任意网站打开页面后，点击收藏夹中的按钮即可启动'
											: 'Open any site, then click the bookmark to activate'}
									</p>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	)
}
