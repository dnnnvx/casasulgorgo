import { isActive, isQuiet, phases } from './calendar.ts'
import { type Day, daily, dayNumber, monthIndex, type Season, seasonMonths } from './seasons.ts'
import type { Group, Phase, Species, SpeciesData } from './types.ts'

const routine: readonly Phase[] = ['present', 'leaf']

// Every file in ./species is one species; its file name becomes the URL slug.
const modules = import.meta.glob<SpeciesData>('./species/*.ts', { eager: true, import: 'species' })

export const catalog: readonly Species[] = Object.entries(modules)
	.map(([path, data]) => ({ ...data, slug: path.slice(path.lastIndexOf('/') + 1, -3) }))
	.sort((a, b) => a.scientificName.localeCompare(b.scientificName))

export const inGroup = (group: Group) => catalog.filter((s) => s.group === group)

export const findSpecies = (slug: string) => catalog.find((s) => s.slug === slug)

/** The wallpaper of pages about no group in particular: up to 24 of the species active this month. */
export const inSeason = (day: Day) =>
	daily(
		catalog.filter((s) => isActive(s, day.month)),
		day,
		24
	)

/** Something worth going out for: breeding, migrating, flowering, fruiting… */
export const isHighlight = (s: Species, month: number) => {
	const phase = phases(s.calendar)[month] ?? 'absent'
	return !(isQuiet(phase) || routine.includes(phase))
}

export const highlightsIn = (season: Season) =>
	catalog.filter((s) => seasonMonths[season].some((m) => isHighlight(s, monthIndex(m))))

/**
 * Species of the day: the day number times a large prime, modulo the number of
 * species active this month. Not random — the same date always gives the same
 * species — but it hops around instead of walking through the list in order,
 * and never suggests something that is hibernating or out of season.
 */
export const speciesOfDay = (day: Day): Species => {
	const active = catalog.filter((s) => isActive(s, day.month))
	const pool = active.length > 0 ? active : catalog
	const species = pool[(dayNumber(day) * 7919) % pool.length] ?? catalog[0]
	if (!species) {
		throw new Error('The species catalog is empty')
	}
	return species
}
