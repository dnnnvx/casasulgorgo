import assert from 'node:assert/strict'
import { test } from 'node:test'
import { filterQuery, matchesText, parseFilter } from '#lib/nature/filter.ts'

const parse = (query: string) => parseFilter(new URLSearchParams(query))
const heron = {
	scientificName: 'Ardea cinerea',
	name: { it: 'Airone cenerino', en: 'Grey heron' }
}

test('reads the filter from the address', () => {
	assert.deepEqual(parse('q=airone&group=birds&month=dec'), {
		q: 'airone',
		group: 'birds',
		month: 'dec'
	})
})

test('ignores missing and made-up values', () => {
	assert.deepEqual(parse(''), { q: '', group: null, month: null })
	assert.deepEqual(parse('group=dragons&month=13'), { q: '', group: null, month: null })
})

test('writes only what is set, and reads back the same filter', () => {
	assert.equal(filterQuery({ q: '', group: null, month: null }), '')
	const filter = { q: 'martin & co', group: 'water-plants', month: 'jan' } as const
	assert.deepEqual(parse(filterQuery(filter)), filter)
})

test('finds a species by either name or the scientific one, in any word order', () => {
	for (const text of ['', ' airone ', 'CENERINO air', 'grey', 'ardea']) {
		assert.ok(matchesText(heron, text), text)
	}
	assert.ok(!matchesText(heron, 'airone rosso'))
})

test('ignores accents and the kind of apostrophe', () => {
	const species = {
		scientificName: 'X',
		name: { it: 'Usignolo d’acqua già', en: 'Cetti’s warbler' }
	}
	assert.ok(matchesText(species, "d'acqua gia"))
	assert.ok(matchesText(species, "cetti's"))
})
