import { monthIndex, type Season, seasonMonths } from './seasons.ts'
import type { Calendar, Phase } from './types.ts'

// Kept apart from the catalog, which needs Vite to load the species files, so Node can test it.

type HasCalendar = { calendar: Calendar<Phase> }

const quiet: readonly Phase[] = ['absent', 'dormant']

/** Not to be seen: away, or resting out of sight. */
export const isQuiet = (phase: Phase) => quiet.includes(phase)

/** Expands a calendar into one phase per month, January first. */
export const phases = <P extends Phase>({ base, periods = [] }: Calendar<P>): P[] => {
	const year: P[] = Array.from({ length: 12 }, () => base)
	for (const { phase, from, to } of periods) {
		const start = monthIndex(from)
		const span = (monthIndex(to) - start + 12) % 12
		for (let i = 0; i <= span; i++) {
			year[(start + i) % 12] = phase
		}
	}
	return year
}

/** Whether the species can be seen (or found active) in a month. */
export const isActive = (s: HasCalendar, month: number) =>
	!isQuiet(phases(s.calendar)[month] ?? 'absent')

/** Species that come and go: absent or dormant for part of the year. */
export const isSeasonal = (s: HasCalendar) => phases(s.calendar).some(isQuiet)

/** Who shows up and who disappears in a season, compared with the month before. */
export const turnover = <T extends HasCalendar>(species: readonly T[], season: Season) => {
	const changes = (s: T, toActive: boolean) =>
		seasonMonths[season].map(monthIndex).some((month) => {
			// +11, not -1: January's previous month is December, never index -1.
			const before = isActive(s, (month + 11) % 12)
			return before !== toActive && isActive(s, month) === toActive
		})
	return {
		arriving: species.filter((s) => changes(s, true)),
		leaving: species.filter((s) => changes(s, false))
	}
}
