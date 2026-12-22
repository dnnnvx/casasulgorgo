import type { Messages } from '../it/index.ts'

export const home: Messages['home'] = {
	title: 'Casa sul Gorgo · Gorghi di Trecenta, nature in Polesine',
	heading: 'A small pond, full of life.',
	scene:
		'The gorgo in isometric pixel art: the house and its vegetable garden, the jetty, a grey heron and a pair of mallards on the water, reeds, poplars and fields all around',
	lead: 'Gorgo della Sposa, in Trecenta: who lives there, season by season, and how to visit it with respect.',
	explore: 'Explore nature',
	plan: 'Plan your visit',
	ofTheDay: 'Species of the day',
	now: 'Now at the gorgo',
	highlights: 'Don’t miss',
	active: (n, total) => `${n} of ${total} species active`,
	visitTitle: 'Before you come',
	visitPoints: [
		'Dawn and dusk are the best times',
		'Bring binoculars and move slowly',
		'Stay on the paths, dogs on a lead'
	],
	groupsTitle: 'Who lives at the gorgo',
	aboutTitle: 'The gorgo',
	originTitle: 'Born of a flood',
	about:
		'We live next to Gorgo della Sposa and want to look after it. This site gathers what lives there, season by season, and how to visit it while respecting nature.',
	origin:
		'A gorgo forms where a flood meets an embankment and digs: here it was the Tartaro river, spilling out of its bed, that left a wide hollow along the Argine della Sposa. Today it is fed by rain and springs.',
	facts: [
		{ value: '7 ha', label: 'The largest gorgo in the provinces of Rovigo and Ferrara' },
		{ value: '12 m', label: 'deep in the northern basin, the larger of its two' },
		{ value: '1269', label: 'The year of a grant deed that already mentions it' },
		{ value: 'Natura 2000', label: 'Protected since 1989 as a site of community importance' }
	],
	legendTitle: 'The legend of the bride',
	legend:
		'The story goes that a young woman, promised by her family to a rich man, loved a poor boy instead. On her wedding day she chose the waters of the gorgo over that marriage. On moonless nights, they say, her lament can still be heard.'
}
