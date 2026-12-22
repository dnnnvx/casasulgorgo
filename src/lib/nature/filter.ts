import type { Localized } from '#lib/i18n/locales.ts'
import { isGroup } from './groups.ts'
import { type Month, months } from './seasons.ts'
import type { Group } from './types.ts'

const accents = /\p{Diacritic}/gu
const apostrophes = /[’‘]/g
const spaces = /\s+/

/** Lower case, no accents, straight apostrophes: what people type matches what we print. */
const plain = (text: string) =>
	text.normalize('NFD').replace(accents, '').replace(apostrophes, "'").toLowerCase()

/** What the species list is narrowed to. It lives in the address, so a filtered list can be shared. */
export type Filter = { q: string; group: Group | null; month: Month | null }

/** Reads the filter from an address anyone can edit: unknown values count as not set. */
export const parseFilter = (params: Pick<URLSearchParams, 'get'>): Filter => {
	const group = params.get('group') ?? ''
	return {
		q: params.get('q') ?? '',
		group: isGroup(group) ? group : null,
		month: months.find((month) => month === params.get('month')) ?? null
	}
}

/** The query string for a filter, with the leading "?"; empty when nothing is set. */
export const filterQuery = (filter: Filter) => {
	const set = Object.entries(filter).filter((entry): entry is [string, string] => Boolean(entry[1]))
	return set.length > 0 ? `?${new URLSearchParams(set)}` : ''
}

/** Whether every typed word appears in one of the names, in either language. */
export const matchesText = (
	{ scientificName, name }: { scientificName: string; name: Localized },
	text: string
) => {
	const names = plain([name.it, name.en, scientificName].join(' '))
	return plain(text)
		.split(spaces)
		.every((word) => names.includes(word))
}
