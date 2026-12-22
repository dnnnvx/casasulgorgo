import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cached } from '#lib/server/cached.ts'

/** A cache whose clock and source the test controls. */
const setup = () => {
	const state = { time: 0, calls: 0, source: () => Promise.resolve('first') }
	const read = cached(
		() => {
			state.calls++
			return state.source()
		},
		{
			freshFor: 100,
			retryAfter: 10,
			keepFor: 1000,
			onError: () => undefined,
			now: () => state.time
		}
	)
	return { state, read }
}

const down = () => Promise.reject(new Error('down'))

test('serves a fresh reading without loading again', async () => {
	const { state, read } = setup()
	await read()
	state.time = 99
	assert.deepEqual(await read(), { value: 'first', at: 0 })
	assert.equal(state.calls, 1)
})

test('loads again once the reading is no longer fresh', async () => {
	const { state, read } = setup()
	await read()
	state.time = 100
	state.source = () => Promise.resolve('second')
	assert.deepEqual(await read(), { value: 'second', at: 100 })
})

test('visitors arriving together share one load', async () => {
	const { state, read } = setup()
	await Promise.all([read(), read(), read()])
	assert.equal(state.calls, 1)
})

test('when the source fails, keeps the last reading and its original time', async () => {
	const { state, read } = setup()
	await read()
	state.time = 500
	state.source = down
	assert.deepEqual(await read(), { value: 'first', at: 0 })
})

test('drops a reading that is too old to be useful', async () => {
	const { state, read } = setup()
	await read()
	state.time = 1000
	state.source = down
	assert.equal(await read(), null)
})

test('waits before trying a failing source again, then recovers', async () => {
	const { state, read } = setup()
	state.source = down
	assert.equal(await read(), null)
	state.time = 9
	assert.equal(await read(), null)
	assert.equal(state.calls, 1)
	state.time = 10
	state.source = () => Promise.resolve('back')
	assert.deepEqual(await read(), { value: 'back', at: 10 })
})
