import { place } from '#lib/config/place.ts'
import { cached } from '#lib/server/cached.ts'

/** WMO weather codes, as listed at https://open-meteo.com/en/docs. */
const codes: Record<Sky, readonly number[]> = {
	clear: [0, 1],
	cloudy: [2],
	overcast: [3],
	fog: [45, 48],
	drizzle: [51, 53, 55, 56, 57],
	rain: [61, 63, 65, 66, 67, 80, 81, 82],
	snow: [71, 73, 75, 77, 85, 86],
	storm: [95, 96, 97, 99]
}
const skyOf = new Map(
	Object.entries(codes).flatMap(([sky, list]) => list.map((code) => [code, sky as Sky] as const))
)

const minute = 60_000

const url = `https://api.open-meteo.com/v1/forecast?${new URLSearchParams([
	['latitude', place.lat.toFixed(4)],
	['longitude', place.lon.toFixed(4)],
	[
		'current',
		'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day'
	],
	['daily', 'sunrise,sunset'],
	['forecast_days', '1'],
	['timezone', 'Europe/Rome'],
	['timeformat', 'unixtime']
])}`

/** The finite number at a path of an untrusted answer; throws when there is none. */
const numberAt = (answer: unknown, ...path: (string | number)[]) => {
	let value = answer
	for (const key of path) {
		value = (value as Record<string | number, unknown> | null | undefined)?.[key]
	}
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		throw new Error(`Open-Meteo sent no number for ${path.join('.')}`)
	}
	return value
}

export type Sky = 'clear' | 'cloudy' | 'overcast' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm'

export type Weather = {
	/** Degrees Celsius. */
	temperature: number
	feelsLike: number
	/** Percent. */
	humidity: number
	/** Kilometres per hour. */
	wind: number
	/** Null for a code we don't know: the numbers are still worth showing. */
	sky: Sky | null
	isDay: boolean
	/** Epoch milliseconds. */
	sunrise: number
	sunset: number
}

/** Asks Open-Meteo for the weather at the gorgo; throws on a slow, failed or malformed answer. */
export const fetchWeather = async (request: typeof fetch = fetch): Promise<Weather> => {
	const response = await request(url, { signal: AbortSignal.timeout(3000) })
	if (!response.ok) {
		throw new Error(`Open-Meteo answered ${response.status}`)
	}
	const answer: unknown = await response.json()
	return {
		temperature: numberAt(answer, 'current', 'temperature_2m'),
		feelsLike: numberAt(answer, 'current', 'apparent_temperature'),
		humidity: numberAt(answer, 'current', 'relative_humidity_2m'),
		wind: numberAt(answer, 'current', 'wind_speed_10m'),
		sky: skyOf.get(numberAt(answer, 'current', 'weather_code')) ?? null,
		isDay: numberAt(answer, 'current', 'is_day') === 1,
		sunrise: numberAt(answer, 'daily', 'sunrise', 0) * 1000,
		sunset: numberAt(answer, 'daily', 'sunset', 0) * 1000
	}
}

/** The current weather at the gorgo, or null when there is no recent reading. */
export const getWeather = cached(() => fetchWeather(), {
	// Open-Meteo updates its current values every 15 minutes.
	freshFor: 10 * minute,
	retryAfter: minute,
	keepFor: 180 * minute,
	// biome-ignore lint/suspicious/noConsole: container logs are where a failing source shows up
	onError: (error) => console.error('Weather is unavailable:', error)
})
