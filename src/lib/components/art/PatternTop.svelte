<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { Species } from '#lib/nature/types.ts'
	import SpeciesPattern from './SpeciesPattern.svelte'

	type Props = {
		/** The sprites on the wallpaper. */
		species: readonly Species[]
		/** Text straight on the wallpaper: title, lead, breadcrumbs. */
		header: Snippet
		/** The first panels of the page: they sit over the fading end of the wallpaper. */
		children?: Snippet
	}

	let { species, header, children }: Props = $props()
</script>

<!-- Top of a page: a wallpaper of species that dissolves into the page behind the first panels. -->
<div class="top">
	<div class="pattern"><SpeciesPattern {species} /></div>
	<div class="header">{@render header()}</div>
	{@render children?.()}
</div>

<style>
	.top {
		--fade: min(100%, 30rem);
		position: relative;
		isolation: isolate;
		background: linear-gradient(var(--meadow), var(--bg) var(--fade));
	}

	.pattern {
		position: absolute;
		z-index: -1;
		inset: 0 0 auto;
		height: var(--fade);
		/* Weaker in the dark, where light sprites under light text would cost it its contrast. */
		color: light-dark(var(--primary-ink), color-mix(in srgb, var(--primary-ink) 60%, transparent));
		opacity: 0.55;
		/* Fades downwards, and stays fainter on the left, under the text. */
		mask-image:
			linear-gradient(#000 25%, transparent),
			linear-gradient(to right, rgb(0 0 0 / 0.5) 30%, #000 70%);
		mask-composite: intersect;
	}

	/* Muted text would be too weak over the sprites. */
	.header {
		--muted: var(--ink);
	}

	/* Small text blurs the sprites right behind it into an even tint; the title is large enough without. */
	.header :global(:is(p, ol)) {
		position: relative;
		z-index: 0;
		width: fit-content;
		font-weight: 500;
	}

	.header :global(:is(p, ol)::before) {
		position: absolute;
		z-index: -1;
		inset: calc(-1 * var(--space-2)) calc(-1 * var(--space-4));
		backdrop-filter: blur(14px);
		mask-image:
			linear-gradient(to right, transparent, #000 1rem calc(100% - 1rem), transparent),
			linear-gradient(transparent, #000 0.5rem calc(100% - 0.5rem), transparent);
		mask-composite: intersect;
		content: "";
	}
</style>
