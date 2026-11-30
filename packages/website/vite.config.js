import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { config as dotenvConfig } from 'dotenv'
import { spawn } from 'node:child_process'
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	statSync,
	writeFileSync,
} from 'node:fs'
import process from 'node:process'
import { dirname, join, resolve } from 'path'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pageAgentPkg = JSON.parse(
	readFileSync(resolve(__dirname, '../page-agent/package.json'), 'utf-8')
)

// Load .env from repo root
dotenvConfig({ path: resolve(__dirname, '../../.env'), quiet: true })

// All SPA routes that need index.html copies for direct access on static hosts
const SPA_ROUTES = []

const SITE_BASE = process.env.VITE_APP_BASE ?? '/'
const SITE_URL = process.env.VITE_SITE_URL ?? 'http://localhost:5173'

function normalizeBase(base) {
	if (!base || base === '/') return '/'
	return base.endsWith('/') ? base : `${base}/`
}

const PAGE_AGENT_DIR = resolve(__dirname, '../page-agent')
const DEMO_IIFE = resolve(PAGE_AGENT_DIR, 'dist/iife/page-agent.demo.js')
const DEMO_SOURCE_DIRS = [
	resolve(PAGE_AGENT_DIR, 'src'),
	resolve(__dirname, '../ui/src'),
	resolve(__dirname, '../core/src'),
	resolve(__dirname, '../page-controller/src'),
	resolve(__dirname, '../llms/src'),
]

function newestMtime(dir) {
	if (!existsSync(dir)) return 0
	let newest = 0
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) newest = Math.max(newest, newestMtime(path))
		else newest = Math.max(newest, statSync(path).mtimeMs)
	}
	return newest
}

function demoIifeIsStale() {
	if (!existsSync(DEMO_IIFE)) return true
	const distMtime = statSync(DEMO_IIFE).mtimeMs
	return DEMO_SOURCE_DIRS.some((dir) => newestMtime(dir) > distMtime)
}

function buildDemoIife() {
	return new Promise((resolveBuild, reject) => {
		const child = spawn('npm', ['run', 'build:demo'], {
			cwd: PAGE_AGENT_DIR,
			stdio: 'inherit',
			shell: true,
		})
		child.on('exit', (code) => {
			if (code === 0) resolveBuild()
			else reject(new Error(`page-agent IIFE build failed with code ${code}`))
		})
		child.on('error', reject)
	})
}

let demoBuild = null
function ensureDemoIife() {
	if (!demoIifeIsStale()) return Promise.resolve()
	demoBuild ??= buildDemoIife().finally(() => {
		demoBuild = null
	})
	return demoBuild
}

function serveNavAgentDemo() {
	return {
		name: 'serve-nav-agent-demo',
		configureServer(server) {
			server.middlewares.use(async (req, res, next) => {
				const url = req.url?.split('?')[0]
				if (url !== '/nav-agent.demo.js') return next()
				try {
					await ensureDemoIife()
					const body = readFileSync(DEMO_IIFE)
					res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
					res.setHeader('Access-Control-Allow-Origin', '*')
					res.setHeader('Cache-Control', 'no-store')
					res.end(body)
				} catch (error) {
					next(error)
				}
			})
		},
		async closeBundle() {
			await ensureDemoIife()
			const dist = resolve(__dirname, 'dist')
			mkdirSync(dist, { recursive: true })
			copyFileSync(DEMO_IIFE, join(dist, 'nav-agent.demo.js'))
			console.log('  ✓ Copied nav-agent.demo.js')
		},
	}
}

function spaRoutes() {
	return {
		name: 'spa-routes',
		closeBundle() {
			const dist = resolve(__dirname, 'dist')
			const src = join(dist, 'index.html')
			for (const route of SPA_ROUTES) {
				const dir = join(dist, route)
				mkdirSync(dir, { recursive: true })
				copyFileSync(src, join(dir, 'index.html'))
			}
			console.log(`  ✓ Copied index.html to ${SPA_ROUTES.length} SPA routes`)

			const today = new Date().toISOString().split('T')[0]
			const urls = ['', ...SPA_ROUTES]
				.map(
					(route) =>
						`  <url>\n    <loc>${SITE_URL}/${route}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
				)
				.join('\n')
			writeFileSync(
				join(dist, 'sitemap.xml'),
				`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
			)
			console.log(`  ✓ Generated sitemap.xml with ${SPA_ROUTES.length + 1} URLs`)
		},
	}
}

// Website Config (React Documentation Site)
export default defineConfig(({ mode }) => ({
	base: normalizeBase(SITE_BASE),
	clearScreen: false,
	plugins: [react(), tailwindcss(), serveNavAgentDemo(), spaRoutes()],
	build: {
		chunkSizeWarningLimit: 2000,
		cssCodeSplit: true,
		rollupOptions: {
			onwarn: function (message, handler) {
				if (message.code === 'EVAL') return
				handler(message)
			},
			output: {
				manualChunks(id) {
					if (/[\\/]node_modules[\\/](react|react-dom|wouter)([\\/]|$)/.test(id)) {
						return 'vendor'
					}
				},
			},
		},
	},
	resolve: {
		alias: {
			'@': resolve(__dirname, 'src'),
		},
	},
	define: {
		...(mode === 'development' && {
			'import.meta.env.LLM_MODEL_NAME': JSON.stringify(process.env.LLM_MODEL_NAME),
			'import.meta.env.LLM_API_KEY': JSON.stringify(process.env.LLM_API_KEY),
			'import.meta.env.LLM_BASE_URL': JSON.stringify(process.env.LLM_BASE_URL),
		}),
		'import.meta.env.VERSION': JSON.stringify(pageAgentPkg.version),
	},
}))
