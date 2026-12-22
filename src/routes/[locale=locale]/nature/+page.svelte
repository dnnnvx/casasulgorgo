<script lang="ts">
	import PatternTop from '#lib/components/art/PatternTop.svelte'
	import PhaseLegend from '#lib/components/nature/PhaseLegend.svelte'
	import SpeciesTable from '#lib/components/nature/SpeciesTable.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import PageHeader from '#lib/components/ui/PageHeader.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { localeTags } from '#lib/i18n/locales.ts'
	import { isActive } from '#lib/nature/calendar.ts'
	import { catalog } from '#lib/nature/catalog.ts'
	import { type Filter, filterQuery, matchesText, parseFilter } from '#lib/nature/filter.ts'
	import { groups, kindOf } from '#lib/nature/groups.ts'
	import { monthIndex, months } from '#lib/nature/seasons.ts'
	import { goto } from '$app/navigation'
	import { page } from '$app/state'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	// The address is the only place the filter is stored. Assigning to a derived holds until the
	// address catches up, so the list reacts at once and typing never waits for the navigation.
	let filter = $derived(parseFilter(page.url.searchParams))
	let month = $derived(filter.month === null ? null : monthIndex(filter.month))

	// The wallpaper follows the group and the month, not the text: it would flicker at every letter.
	let wallpaper = $derived(
		catalog.filter(
			(s) =>
				(filter.group === null || s.group === filter.group) &&
				(month === null || isActive(s, month))
		)
	)

	let sections = $derived.by(() => {
		const byName = new Intl.Collator(localeTags[i18n.locale])
		const found = catalog
			.filter((s) => month === null || isActive(s, month))
			.filter((s) => matchesText(s, filter.q))
			.sort((a, b) => byName.compare(i18n.t(a.name), i18n.t(b.name)))
		return groups
			.filter((group) => filter.group === null || group === filter.group)
			.map((group) => ({ group, species: found.filter((s) => s.group === group) }))
			.filter(({ species }) => species.length > 0)
	})
	let count = $derived(sections.reduce((sum, { species }) => sum + species.length, 0))

	let kinds = $derived([...new Set(sections.map(({ group }) => kindOf(group)))])

	const narrow = (next: Filter) => {
		filter = next
		// Replaces the entry: otherwise Back would step through every letter typed.
		return goto(i18n.path('/nature') + filterQuery(next), { replace: true, reset: false })
	}

	const fromForm = (form: HTMLFormElement) => {
		const entries = [...new FormData(form)].map(([key, value]) => [key, String(value)])
		return narrow(parseFilter(new URLSearchParams(entries)))
	}
</script>

<Seo title={i18n.m.nature.title} description={i18n.m.nature.lead} />

<PatternTop species={wallpaper}>
	{#snippet header()}
		<PageHeader title={i18n.m.nature.title} lead={i18n.m.nature.lead} />
	{/snippet}
	<div class="wrap">
		<!-- A plain GET form: without JavaScript, Enter loads the same address the script would set. -->
		<search>
			<form
				class="sheet"
				oninput={(event) => fromForm(event.currentTarget)}
				onsubmit={(event) => {
					event.preventDefault()
					fromForm(event.currentTarget)
				}}
			>
				<label class="search">
					<span class="overline">{i18n.m.nature.search}</span>
					<input
						type="search"
						class="control"
						name="q"
						value={filter.q}
						placeholder={i18n.m.nature.searchHint}
						autocomplete="off"
						enterkeyhint="search"
					>
				</label>
				<label>
					<span class="overline">{i18n.m.nature.group}</span>
					<select class="control" name="group" value={filter.group ?? ''}>
						<option value="">{i18n.m.nature.allGroups}</option>
						{#each groups as group (group)}
							<option value={group}>{i18n.m.groups[group].name}</option>
						{/each}
					</select>
				</label>
				<label>
					<span class="overline">{i18n.m.nature.filter}</span>
					<select class="control" name="month" value={filter.month ?? ''}>
						<option value="">{i18n.m.common.allYear}</option>
						{#each months as key, i (key)}
							<option value={key}>
								{i18n.m.months[key]}{i === data.today.month ? ` (${i18n.m.nature.thisMonth})` : ''}
							</option>
						{/each}
					</select>
				</label>
				<noscript><button type="submit">{i18n.m.nature.search}</button></noscript>
			</form>
		</search>
	</div>
</PatternTop>

<div class="wrap page">
	<p class="count">
		<span role="status">{i18n.m.common.species(count)}</span>
		{#if filterQuery(filter)}
			<a href={i18n.path('/nature')} data-sveltekit-reset="false">{i18n.m.nature.reset}</a>
		{/if}
	</p>

	{#if count > 0}
		<details>
			<summary>{i18n.m.nature.legend}</summary>
			<PhaseLegend {kinds} />
		</details>
		<SpeciesTable {sections} month={month ?? data.today.month} />
	{:else}
		<p class="sheet empty">{i18n.m.nature.empty}</p>
	{/if}
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding-top: var(--space-4);
	}

	form {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-3);
		padding: var(--space-4);
	}

	.search {
		grid-column: 1 / -1;
	}

	@media (min-width: 44rem) {
		form {
			grid-template-columns: 2fr 1fr 1fr;
		}

		.search {
			grid-column: auto;
		}
	}

	label {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
	}

	.count {
		display: flex;
		gap: var(--space-3);
		font-size: var(--text-s);
		font-variant-numeric: tabular-nums;
	}

	summary {
		margin-bottom: var(--space-2);
		color: var(--muted);
		font-size: var(--text-s);
		cursor: pointer;
	}

	.empty {
		padding: var(--space-5) var(--space-4);
		color: var(--muted);
	}
</style>
