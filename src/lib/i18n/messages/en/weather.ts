import type { Messages } from '../it/index.ts'

export const weather: Messages['weather'] = {
	title: 'Weather',
	at: (time) => `at ${time}`,
	feelsLike: (degrees) => `Feels like ${degrees}°`,
	loading: 'On its way…',
	unavailable: 'Weather is not available right now.',
	humidity: 'Humidity',
	wind: 'Wind',
	sky: {
		clear: 'Clear',
		cloudy: 'Partly cloudy',
		overcast: 'Overcast',
		fog: 'Fog',
		drizzle: 'Drizzle',
		rain: 'Rain',
		snow: 'Snow',
		storm: 'Thunderstorm'
	}
}
