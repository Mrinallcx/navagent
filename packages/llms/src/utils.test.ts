import { describe, expect, it } from 'vitest'

import { modelPatch, normalizeModelName } from './utils'

describe('modelPatch groq', () => {
	it('does not send enable_thinking for Qwen on Groq', () => {
		const body = modelPatch(
			{ model: 'qwen/qwen3.8-27b', messages: [], tools: [] },
			'https://api.groq.com/openai/v1'
		)
		expect(body.enable_thinking).toBeUndefined()
	})
})

describe('normalizeModelName', () => {
	it.each([
		['gpt-5.2', 'gpt-52'],
		['gpt_5_2', 'gpt52'],
		['GPT-52-2026-01-01', 'gpt-52-2026-01-01'],
		['openai/gpt-5.2-chat', 'gpt-52-chat'],
		['claude_sonnet4_5', 'claudesonnet45'],
	])('%s -> %s', (input, expected) => {
		expect(normalizeModelName(input)).toBe(expected)
	})
})
