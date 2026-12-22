import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fetchWeather } from '#lib/server/weather.ts'

/** A real Open-Meteo answer (22 December 2026), trimmed to what we read. */
const answer = (current: [string, unknown][] = []) => ({
	current: Object.fromEntries([
		['temperature_2m', 8.9],
		['apparent_temperature', 7.3],
		['relative_humidity_2m', 89],
		['wind_speed_10m', 6.4],
		['weather_code', 3],
		['is_day', 1],
		...current
	]),
	daily: { sunrise: [1_797_922_195], sunset: [1_797_953_747] }
})

const replying =
	(body: unknown, status = 200) =>
	() =>
		Promise.resolve(new Response(JSON.stringify(body), { status }))

test('reads the current weather and sun times', async () => {
	assert.deepEqual(await fetchWeather(replying(answer())), {
		temperature: 8.9,
		feelsLike: 7.3,
		humidity: 89,
		wind: 6.4,
		sky: 'overcast',
		isDay: true,
		sunrise: 1_797_922_195_000,
		sunset: 1_797_953_747_000
	})
})

test('keeps the numbers when the weather code is unknown', async () => {
	const weather = await fetchWeather(replying(answer([['weather_code', 42]])))
	assert.equal(weather.sky, null)
	assert.equal(weather.temperature, 8.9)
})

test('rejects a missing or non-numeric value instead of showing it', async () => {
	const message = 'Open-Meteo sent no number for current.temperature_2m'
	await assert.rejects(fetchWeather(replying(answer([['temperature_2m', null]]))), { message })
	await assert.rejects(fetchWeather(replying({})), { message })
})

test('rejects an error status', async () => {
	await assert.rejects(fetchWeather(replying({ error: true }, 400)), {
		message: 'Open-Meteo answered 400'
	})
})

test('sends a time limit with the request', async () => {
	let signal: AbortSignal | null | undefined
	await fetchWeather((_url, init) => {
		signal = init?.signal
		return replying(answer())()
	})
	assert.ok(signal instanceof AbortSignal)
})
