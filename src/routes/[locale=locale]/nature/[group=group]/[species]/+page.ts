import { error } from '@sveltejs/kit'
import { findSpecies, inGroup } from '#lib/nature/catalog.ts'
import type { PageLoad } from './$types'

export const load: PageLoad = ({ params }) => {
	const species = findSpecies(params.species)
	if (species?.group !== params.group) {
		error(404)
	}
	const group = inGroup(species.group)
	const next = group.indexOf(species) + 1
	return {
		species,
		group,
		// The ones that follow it, starting over at the end: page after page leads through the whole group.
		related: [...group.slice(next), ...group.slice(0, next - 1)].slice(0, 4)
	}
}
