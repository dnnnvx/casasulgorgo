import type { Messages } from '../it/index.ts'

export const seasonsPage: Messages['seasonsPage'] = {
	title: 'Seasons',
	lead: 'Seasons are nature’s clock. Here is what happens at the gorgo through the year.',
	current: 'Current season',
	highlights: 'Stars of the season',
	arriving: 'Arriving or waking up',
	leaving: 'Leaving or going to rest',
	active: (n) => `${n} active`,
	others: 'The other seasons',
	calendar: 'Full calendar',
	legend: 'Legend'
}
