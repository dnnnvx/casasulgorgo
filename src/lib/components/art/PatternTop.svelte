<script lang="ts">
	import type { Snippet } from 'svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import type { Species } from '#lib/nature/types.ts'
	import IsoBoard from './IsoBoard.svelte'
	import SpeciesParade from './SpeciesParade.svelte'

	type Props = {
		/** Text on the flat page above the board: title, lead, breadcrumbs. */
		header: Snippet
		/** The first panels of the page: they start a band down the board and cover where it ends. */
		children?: Snippet
		/** Species that walk in a row between the text and the board; none, no row. */
		parade?: readonly Species[] | undefined
	}

	let { header, children, parade }: Props = $props()
	const i18n = getI18n()
	let paused = $state(false)
</script>

<!-- Top of a page: the text on the flat page, then the isometric board under the first panels. -->
<div class="top">
	<div class="header">{@render header()}</div>
	{#if parade?.length}
		<div class="parade"><SpeciesParade species={parade} {paused} /></div>
		<!-- Motion that runs for more than five seconds needs a way to stop it (WCAG 2.2.2). -->
		<button
			class="motion"
			type="button"
			aria-pressed={paused}
			aria-label={paused ? i18n.m.common.playMotion : i18n.m.common.pauseMotion}
			onclick={() => {
				paused = !paused
			}}
		>
			<Icon name={paused ? 'play' : 'pause'} size={16} />
		</button>
	{/if}
	<div class="board">
		<div class="land"><IsoBoard /></div>
		{@render children?.()}
	</div>
</div>

<style>
	.top {
		position: relative;
	}

	/* The first panels start a band below the board's back edge and cover where it ends. */
	.board {
		--band: 11rem;
		position: relative;
		isolation: isolate;
		padding-top: var(--band);
	}

	/*
	 * Ends halfway down the first panels, however tall they are: the box is the band plus the
	 * panels, so halfway down them is (100% + band) / 2. Never taller than the board itself.
	 */
	.land {
		position: absolute;
		z-index: -1;
		inset: 0 0 auto;
		height: min((100% + var(--band)) / 2, 30rem);
		overflow: hidden;
	}

	/*
	 * The board stays put while the page scrolls over it: scrolled 1:1 down within its clipped
	 * window, it holds still on screen. Scroll-linked motion can upset vestibular disorders, and
	 * browsers without scroll timelines just scroll it with the page.
	 */
	@media (prefers-reduced-motion: no-preference) {
		@supports (animation-timeline: scroll()) {
			.land :global(canvas) {
				animation: hold linear both;
				animation-timeline: scroll(root);
				animation-range: 0 75rem;
			}
		}
	}

	/* Past 75rem of scroll the window is off the top of any screen, so nothing needs to hold. */
	@keyframes hold {
		to {
			transform: translateY(75rem);
		}
	}

	/*
	 * Halfway between the lead and the board: sprites stand at the bottom of a slot as tall as the
	 * tallest one, so the space above them is already larger and the bottom padding evens it out.
	 */
	.parade {
		padding-block: 0 var(--space-6);
	}

	.motion {
		position: absolute;
		top: var(--space-3);
		right: var(--gutter);
		display: grid;
		place-items: center;
		width: var(--switch-size);
		height: var(--switch-size);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-pill);
		background: var(--panel);
		color: var(--ink);
		cursor: pointer;
	}

	/* Nothing moves, so there is nothing to pause. */
	@media (prefers-reduced-motion: reduce) {
		.motion {
			display: none;
		}
	}

	/* The lead and breadcrumbs introduce the page, so they read a step stronger than body text. */
	.header {
		--muted: var(--ink-soft);
	}

	.header :global(:is(p, ol)) {
		color: var(--ink-soft);
		font-weight: 650;
	}
</style>
