<script lang="ts">
	import PatternTop from '#lib/components/art/PatternTop.svelte'
	import PhaseLegend from '#lib/components/nature/PhaseLegend.svelte'
	import PhotoTile from '#lib/components/nature/PhotoTile.svelte'
	import SeasonCell from '#lib/components/nature/SeasonCell.svelte'
	import SpeciesStrip from '#lib/components/nature/SpeciesStrip.svelte'
	import YearGrid from '#lib/components/nature/YearGrid.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Card from '#lib/components/ui/Card.svelte'
	import PageHeader from '#lib/components/ui/PageHeader.svelte'
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { highlightsIn, inGroup, inSeason } from '#lib/nature/catalog.ts'
	import { groups, kindOf } from '#lib/nature/groups.ts'
	import { speciesPath, yearRow } from '#lib/nature/labels.ts'
	import { daily, seasonOf, seasonsFrom } from '#lib/nature/seasons.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	let current = $derived(seasonOf(data.today.month))
	// In order from now, so the page reads as "what's next".
	let others = $derived(seasonsFrom(current).slice(1))
	let highlights = $derived(highlightsIn(current))
	let star = $derived(
		daily(
			highlights.filter((s) => s.photos?.length),
			data.today,
			1
		)[0]
	)

	const kinds = ['animal', 'plant'] as const
	let calendars = $derived(
		kinds.map((kind) => ({
			kind,
			rows: groups
				.filter((g) => kindOf(g) === kind)
				.flatMap(inGroup)
				.map((s) => yearRow(s, i18n.t(s.name), i18n.path(speciesPath(s))))
		}))
	)
</script>

<Seo title={i18n.m.seasonsPage.title} description={i18n.m.seasonsPage.lead} />

<PatternTop species={highlights.length > 0 ? highlights : inSeason(data.today)}>
	{#snippet header()}
		<PageHeader title={i18n.m.seasonsPage.title} lead={i18n.m.seasonsPage.lead} />
	{/snippet}
	<div class="wrap">
		<div class="sheet cells now">
			<SeasonCell season={current} current />
			{#if star}
				<PhotoTile species={star} />
			{/if}
			{#if highlights.length > 0}
				<div class="strip">
					<SpeciesStrip species={highlights} label={i18n.m.seasonsPage.highlights} />
				</div>
			{/if}
		</div>
	</div>
</PatternTop>

<section class="wrap section" aria-labelledby="calendar">
	<SectionHeading id="calendar" title={i18n.m.seasonsPage.calendar} />
	{#each calendars as calendar (calendar.kind)}
		<div class="calendar">
			<Card>
				<h3 class="overline">{i18n.m.kinds[calendar.kind]}</h3>
				<YearGrid
					rows={calendar.rows}
					caption="{i18n.m.seasonsPage.calendar}: {i18n.m.kinds[calendar.kind]}"
					current={data.today.month}
				/>
				<PhaseLegend kinds={[calendar.kind]} />
			</Card>
		</div>
	{/each}
</section>

<section class="wrap section" aria-label={i18n.m.seasonsPage.others}>
	<div class="sheet cells others">
		{#each others as season (season)}
			<SeasonCell {season} />
		{/each}
	</div>
</section>

<style>
	.calendar {
		margin-bottom: var(--card-gap);
	}

	@media (min-width: 52rem) {
		.now {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}

		.strip {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 60rem) {
		.others {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
