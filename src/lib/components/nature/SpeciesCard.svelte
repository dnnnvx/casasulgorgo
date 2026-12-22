<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import Backdrop from '#lib/components/ui/Backdrop.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { speciesPath } from '#lib/nature/labels.ts'
	import type { Species } from '#lib/nature/types.ts'
	import YearStrip from './YearStrip.svelte'

	/** One cell of a SpeciesGrid; current: the month (0-11) to ring on the mini calendar. */
	let { species, current }: { species: Species; current?: number | undefined } = $props()
	const i18n = getI18n()

	let photo = $derived(species.photos?.[0])
	// Commons makes thumbnails in fixed widths: 500px is enough for a card. Any other address stays as it is.
	let thumbnail = $derived(photo?.src.replace(/\/960px-(?=[^/]+$)/, '/500px-'))
</script>

<div class="card">
	<Tile href={i18n.path(speciesPath(species))}>
		<span class="art">
			{#if photo}
				<!-- The name sits right below it, so the photo is decorative here. -->
				<img src={thumbnail} alt="" width={photo.width} height={photo.height} loading="lazy">
			{:else}
				<Backdrop theme={species.group}>
					<span class="sprite"><SpriteIcon art={species.sprite} /></span>
				</Backdrop>
			{/if}
		</span>
		<span class="text">
			<span class="name">{i18n.t(species.name)}</span>
			<span class="latin">{species.scientificName}</span>
			<span class="year"><YearStrip {species} {current} /></span>
		</span>
	</Tile>
</div>

<style>
	.card {
		--tile-padding: 0;
		height: 100%;
	}

	/* The arrow lies on the photo here. */
	.card :global(.arrow) {
		color: #fff;
		text-shadow: 0 0 4px rgb(0 0 0 / 0.6);
	}

	.art {
		display: block;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		/* Shows until the photo arrives. */
		background: var(--surface-2);
	}

	.art :global(.backdrop) {
		height: 100%;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* Tall photos lose their bottom rather than the head; wide ones stay centred. */
		object-position: 50% 15%;
	}

	.sprite {
		display: grid;
		place-items: center;
		height: 100%;
	}

	.sprite :global(svg) {
		max-width: 5rem;
	}

	@media (prefers-reduced-motion: no-preference) {
		img,
		.sprite {
			transition: transform 0.7s ease-out;
		}

		.card:hover :is(img, .sprite) {
			transform: scale(1.05);
		}
	}

	.text {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: var(--space-1) var(--space-3) var(--space-3);
	}

	.name {
		font-weight: 500;
		line-height: 1.25;
	}

	.latin {
		color: var(--muted);
		font-size: var(--text-s);
		font-style: italic;
	}

	.year {
		margin-top: auto;
		padding-top: var(--space-3);
	}
</style>
