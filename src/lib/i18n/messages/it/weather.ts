/** The live weather. */
export const weather = {
	title: 'Meteo',
	at: (time: string) => `alle ${time}`,
	feelsLike: (degrees: number) => `Percepiti ${degrees}°`,
	loading: 'In arrivo…',
	unavailable: 'Meteo non disponibile al momento.',
	humidity: 'Umidità',
	wind: 'Vento',
	sky: {
		clear: 'Sereno',
		cloudy: 'Poco nuvoloso',
		overcast: 'Coperto',
		fog: 'Nebbia',
		drizzle: 'Pioviggine',
		rain: 'Pioggia',
		snow: 'Neve',
		storm: 'Temporale'
	}
}
