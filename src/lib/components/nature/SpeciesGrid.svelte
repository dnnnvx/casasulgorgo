<script lang="ts">
	import PhotoTile from '#lib/components/nature/PhotoTile.svelte'
	import SpeciesCard from '#lib/components/nature/SpeciesCard.svelte'
	import type { Species } from '#lib/nature/types.ts'

	type Props = {
		species: readonly Species[]
		/** The month (0-11) each card highlights. */
		current: number
		/** Shown first and four times as large. */
		feature?: Species | undefined
	}

	let { species, current, feature }: Props = $props()

	let others = $derived(species.filter((s) => s !== feature))
	// A small group fills one row instead of leaving a gap.
	let columns = $derived(Math.min(species.length, 4))
</script>

<ul class="sheet cells" style:--columns={columns}>
	{#if feature}
		<li class="feature"><PhotoTile species={feature} /></li>
	{/if}
	{#each others as item (item.slug)}
		<li><SpeciesCard species={item} {current} /></li>
	{/each}
</ul>

<style>
	/* The last row can be short, so each cell draws its own hairline and the rest stays panel-coloured. */
	ul {
		--fill: var(--panel);
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		box-shadow: 0 0 0 1px var(--line);
	}

	.feature {
		grid-column: span 2;
	}

	@media (min-width: 44rem) {
		ul {
			grid-template-columns: repeat(min(var(--columns), 3), minmax(0, 1fr));
		}

		.feature {
			grid-row: span 2;
		}
	}

	@media (min-width: 64rem) {
		ul {
			grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		}
	}
</style>
