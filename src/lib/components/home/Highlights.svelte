<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import PhotoTile from '#lib/components/nature/PhotoTile.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { phases } from '#lib/nature/calendar.ts'
	import { catalog, isHighlight, speciesOfDay } from '#lib/nature/catalog.ts'
	import { phaseLabel, speciesPath } from '#lib/nature/labels.ts'
	import { type Day, daily } from '#lib/nature/seasons.ts'

	/** What is worth going out for this month: one species with its photo, up to seven more beside it. */
	let { day }: { day: Day } = $props()
	const i18n = getI18n()

	// The species of the day already has its own cell further up.
	let candidates = $derived(
		catalog.filter((s) => isHighlight(s, day.month) && s !== speciesOfDay(day))
	)
	let picks = $derived(daily(candidates, day, 8))
	let feature = $derived(picks.find((s) => s.photos?.length) ?? picks[0])
	let others = $derived(picks.filter((s) => s !== feature))
</script>

<div class="sheet cells">
	{#if feature}
		<div class="feature"><PhotoTile species={feature} /></div>
	{/if}
	<ul class="cells">
		{#each others as s (s.slug)}
			<li>
				<Tile href={i18n.path(speciesPath(s))}>
					<span class="sprite"><SpriteIcon art={s.sprite} /></span>
					<span class="name">{i18n.t(s.name)}</span>
					<span class="phase"
						>{phaseLabel(i18n.m, s.kind, phases(s.calendar)[day.month] ?? 'absent')}</span
					>
				</Tile>
			</li>
		{/each}
		<!-- Takes whatever is left of the last row, so the grid never has a hole. -->
		<li
			class="all"
			style:--span-2={2 - (others.length % 2)}
			style:--span-4={4 - (others.length % 4)}
		>
			<Tile href={i18n.path('/nature')}>
				<span class="total">{i18n.m.common.species(catalog.length)}</span>
				<span class="phase">{i18n.m.common.seeAll}</span>
			</Tile>
		</li>
	</ul>
</div>

<style>
	ul {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		background: var(--line);
		list-style: none;
		--tile-padding: var(--space-4);
	}

	.all {
		grid-column: span var(--span-2);
	}

	@media (min-width: 44rem) {
		ul {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.all {
			grid-column: span var(--span-4);
		}
	}

	@media (min-width: 64rem) {
		.sheet {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}
	}

	.sprite {
		width: 3.5rem;
		margin-bottom: auto;
		padding: var(--space-1);
		border-radius: var(--radius-s);
		background: var(--tile);
	}

	.name {
		margin-top: var(--space-2);
		font-weight: 500;
		line-height: 1.25;
	}

	.phase {
		color: var(--muted);
		font-size: var(--text-s);
	}

	.total {
		margin-top: auto;
		font-size: var(--text-2xl);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}
</style>
