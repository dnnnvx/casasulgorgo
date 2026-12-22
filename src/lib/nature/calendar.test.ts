import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isActive, phases, turnover } from '#lib/nature/calendar.ts'
import type { AnimalPhase, Calendar } from '#lib/nature/types.ts'

const year = (calendar: Calendar<AnimalPhase>) => ({ calendar })

const resident = year({ base: 'present' })
const summerVisitor = year({
	base: 'absent',
	periods: [{ phase: 'breeding', from: 'apr', to: 'aug' }]
})
const winterVisitor = year({
	base: 'absent',
	periods: [{ phase: 'wintering', from: 'nov', to: 'feb' }]
})
const all = [resident, summerVisitor, winterVisitor]

test('a period can run over the new year', () => {
	const active = phases(winterVisitor.calendar).flatMap((phase, i) =>
		phase === 'wintering' ? [i] : []
	)
	assert.deepEqual(active, [0, 1, 10, 11])
	assert.ok(isActive(winterVisitor, 0))
	assert.ok(!isActive(winterVisitor, 5))
})

test('arriving is the first active month, leaving the first quiet one', () => {
	assert.deepEqual(turnover(all, 'spring'), { arriving: [summerVisitor], leaving: [winterVisitor] })
	assert.deepEqual(turnover(all, 'autumn'), { arriving: [winterVisitor], leaving: [summerVisitor] })
})

test('December follows November, and staying is not arriving', () => {
	assert.deepEqual(turnover(all, 'winter'), { arriving: [], leaving: [] })
	const january = year({ base: 'present', periods: [{ phase: 'dormant', from: 'dec', to: 'dec' }] })
	assert.deepEqual(turnover([january], 'winter'), { arriving: [january], leaving: [january] })
})
