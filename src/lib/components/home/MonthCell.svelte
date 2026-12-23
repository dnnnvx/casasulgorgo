<script lang="ts">
	import Badge from '#lib/components/ui/Badge.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { isActive } from '#lib/nature/calendar.ts'
	import { catalog } from '#lib/nature/catalog.ts'
	import { months, seasonOf } from '#lib/nature/seasons.ts'
	import { blockStyle } from '#lib/styles/block.ts'

	/** What the gorgo offers this month: the season, and how much there is to see. */
	let { month }: { month: number } = $props()
	const i18n = getI18n()

	let season = $derived(seasonOf(month))
	let active = $derived(catalog.filter((s) => isActive(s, month)).length)
</script>

<section aria-labelledby="month" style={blockStyle(season)}>
	<h2 id="month" class="overline">{i18n.m.home.now}</h2>
	<p class="month">
		<span>{i18n.m.months[months[month] ?? 'jan']}</span>
		<Badge dot="var(--{season})">{i18n.m.seasons[season]}</Badge>
	</p>
	<p class="note">{i18n.m.seasonNotes[season]}</p>
	<p class="count">
		<a href={i18n.path('/nature')}>{i18n.m.home.active(active, catalog.length)}</a>
	</p>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-4);
		background: var(--block);
		color: var(--ink);
	}

	.month {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-display);
		font-size: var(--text-xl);
		line-height: 1.2;
	}

	.note {
		color: var(--muted);
		font-size: var(--text-s);
	}

	.count {
		margin-top: auto;
		font-size: var(--text-s);
		font-weight: 500;
	}
</style>
