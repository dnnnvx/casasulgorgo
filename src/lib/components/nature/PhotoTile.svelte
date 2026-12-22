<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import Backdrop from '#lib/components/ui/Backdrop.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { speciesPath } from '#lib/nature/labels.ts'
	import type { Species } from '#lib/nature/types.ts'

	/** A species with its photo filling the cell (or its sprite, when there is no photo). */
	let { species, label }: { species: Species; label?: string | undefined } = $props()
	const i18n = getI18n()

	let photo = $derived(species.photos?.[0])
</script>

<Tile href={i18n.path(speciesPath(species))} tone="photo">
	{#snippet media()}
		{#if photo}
			<!-- The name sits on top of it, so the photo is decorative here. -->
			<img src={photo.src} alt="" width={photo.width} height={photo.height}>
		{:else}
			<Backdrop theme={species.group}>
				<span class="sprite"><SpriteIcon art={species.sprite} /></span>
			</Backdrop>
		{/if}
	{/snippet}
	<div class="text">
		{#if label}
			<h2>{label}</h2>
		{/if}
		<p class="name">{i18n.t(species.name)}</p>
		<p class="latin">{species.scientificName}</p>
		<p class="summary">{i18n.t(species.summary)}</p>
	</div>
</Tile>

<style>
	img {
		display: block;
		object-fit: cover;
		/* Tall photos lose their bottom rather than the head; wide ones stay centred. */
		object-position: 50% 15%;
	}

	.sprite {
		display: block;
		width: 8rem;
		margin: var(--space-4) auto;
	}

	/* The photo sets no height of its own: the gap above the name keeps enough of it visible. */
	.text {
		display: flex;
		flex: 1;
		flex-direction: column;
		text-shadow: 0 1px 3px rgb(0 0 0 / 0.5);
	}

	h2 {
		align-self: flex-start;
		margin-bottom: 4rem;
		padding: var(--space-1) var(--space-3);
		border-radius: var(--radius-pill);
		background: rgb(12 18 8 / 0.6);
		font-family: var(--font-body);
		font-size: var(--text-s);
		letter-spacing: normal;
	}

	.name {
		margin-top: auto;
		padding-top: 5rem;
		font-family: var(--font-display);
		font-size: var(--text-xl);
		line-height: 1.2;
	}

	.latin,
	.summary {
		font-size: var(--text-s);
	}

	h2 + .name {
		padding-top: 0;
	}

	.latin {
		font-style: italic;
	}
</style>
