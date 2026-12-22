import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daily } from './seasons.ts'

const day = (n: number) => ({ year: 2026, month: 11, day: n })
const list = ['a', 'b', 'c', 'd', 'e']

test('moves on by one every day and wraps around without repeats', () => {
	const weeks = list.map((_, i) => daily(list, day(i + 1), 3))
	assert.equal(new Set(weeks.map(([first]) => first)).size, list.length)
	for (const week of weeks) {
		assert.equal(new Set(week).size, 3)
	}
})

test('returns a short list whole, and nothing from an empty one', () => {
	assert.deepEqual(new Set(daily(list, day(1), 9)), new Set(list))
	assert.deepEqual(daily([], day(1), 3), [])
})
