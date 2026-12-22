<script lang="ts">
	import Backdrop from '#lib/components/ui/Backdrop.svelte'
	import Badge from '#lib/components/ui/Badge.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { isActive, turnover } from '#lib/nature/calendar.ts'
	import { catalog } from '#lib/nature/catalog.ts'
	import { filterQuery } from '#lib/nature/filter.ts'
	import { speciesPath } from '#lib/nature/labels.ts'
	import { monthIndex, type Season, seasonMonths } from '#lib/nature/seasons.ts'

	/** One season: what it is like, its months, and who comes and goes. */
	let { season, current = false }: { season: Season; current?: boolean } = $props()
	const i18n = getI18n()

	let { arriving, leaving } = $derived(turnover(catalog, season))
	let moves = $derived(
		[
			{ label: i18n.m.seasonsPage.arriving, species: arriving },
			{ label: i18n.m.seasonsPage.leaving, species: leaving }
		].filter(({ species }) => species.length > 0)
	)
</script>

<section aria-labelledby="season-{season}">
	{#if !current}
		<div class="band"><Backdrop theme={season} /></div>
	{/if}
	<h2 id="season-{season}">
		<span class="dot" style:background="var(--{season})"></span>
		{i18n.m.seasons[season]}
		{#if current}
			<Badge tone="primary">{i18n.m.seasonsPage.current}</Badge>
		{/if}
	</h2>
	<p class="note">{i18n.m.seasonNotes[season]}</p>
	<ul class="months">
		{#each seasonMonths[season] as month (month)}
			<li>
				<a href={i18n.path('/nature') + filterQuery({ q: '', group: null, month })}>
					<span>{i18n.m.months[month]}</span>
					<span class="active">
						{i18n.m.seasonsPage.active(
							catalog.filter((s) => isActive(s, monthIndex(month))).length
						)}
					</span>
				</a>
			</li>
		{/each}
	</ul>
	{#each moves as { label, species } (label)}
		<div>
			<h3 class="overline">{label} ({species.length})</h3>
			<ul class="names">
				{#each species as s (s.slug)}
					<li><a href={i18n.path(speciesPath(s))}>{i18n.t(s.name)}</a></li>
				{/each}
			</ul>
		</div>
	{/each}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
	}

	/* Bleeds to the edges of the cell. */
	.band {
		height: 5rem;
		margin: calc(-1 * var(--space-4)) calc(-1 * var(--space-4)) 0;
	}

	.band :global(.backdrop) {
		height: 100%;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-xl);
	}

	.dot {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
	}

	.note {
		max-width: 42rem;
		color: var(--muted);
		font-size: var(--text-s);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.months {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-2);
		max-width: 32rem;
	}

	.months a {
		display: flex;
		flex-direction: column;
		padding: var(--space-2);
		border-radius: var(--radius-s);
		background: var(--chip);
		color: var(--ink);
		font-size: var(--text-s);
		font-weight: 500;
		line-height: 1.35;
		text-decoration: none;
	}

	.months a:hover {
		background: var(--chip-hover);
	}

	.active {
		color: var(--muted);
		font-size: var(--text-xs);
		font-weight: 400;
	}

	.names {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--space-3);
		font-size: var(--text-s);
	}

	/* Tall enough to tap without a chip around every name. */
	.names a {
		display: inline-block;
		padding-block: var(--space-1);
	}
</style>
