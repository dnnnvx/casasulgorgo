import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { seasons } from '../nature/seasons.ts'

const declaration = /^\s*(--[\w-]+):\s*([^;]+);/gm
const reference = /^var\((--[\w-]+)\)$/
const lightDark = /^light-dark\((#\w+),\s*(#\w+)\)$/
const textPair = /^--on-(block-[\w-]+)$/

const css = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf8')
const tokens = new Map(
	[...css.matchAll(declaration)].map(([, name = '', value = '']) => [name, value.trim()])
)

const lookup = (name: string) => {
	const value = tokens.get(name)
	if (value === undefined) {
		throw new Error(`${name} is not defined`)
	}
	return value
}

const resolve = (value: string): string => {
	const name = reference.exec(value)?.[1]
	return name ? resolve(lookup(name)) : value
}

/** Both sides of `light-dark(a, b)`, or the value twice when it is the same in both themes. */
const themes = (name: string): [string, string] => {
	const value = resolve(lookup(name))
	const [, light, dark] = lightDark.exec(value) ?? []
	return light && dark ? [light, dark] : [value, value]
}

// WCAG 2.x relative luminance and contrast ratio.
const luminance = (hex: string) => {
	const channel = (i: number) => {
		const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
		return c <= 0.039_28 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
	}
	return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}
const contrast = (a: string, b: string) => {
	const [x, y] = [luminance(a), luminance(b)]
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

// A fill is any block with a text colour paired to it; --block-ink and --block-cream are the text colours.
const blocks = [...tokens.keys()].flatMap((name) => {
	const fill = textPair.exec(name)?.[1]
	return fill ? [`--${fill}`] : []
})

test('every season has a block', () => {
	for (const season of seasons) {
		assert.ok(blocks.includes(`--block-${season}`), season)
	}
})

for (const fill of blocks) {
	test(`text on ${fill} meets AA (4.5:1)`, () => {
		const ratio = contrast(themes(fill)[0], themes(`--on-${fill.slice(2)}`)[0])
		assert.ok(ratio >= 4.5, `${ratio.toFixed(2)}:1`)
	})
}
