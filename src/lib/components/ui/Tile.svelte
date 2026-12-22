<script lang="ts">
	import type { Snippet } from 'svelte'

	type Props = {
		children: Snippet
		/** Makes the whole tile a link, with an arrow in the corner. */
		href?: string | undefined
		tone?: 'panel' | 'forest' | 'photo'
		/** Fills the tile behind the text (tone photo). */
		media?: Snippet | undefined
		/** A large faint drawing in the bottom corner. */
		ghost?: Snippet | undefined
	}

	let { children, href, tone = 'panel', media, ghost }: Props = $props()
</script>

<!-- One cell of a .cells grid. On hover its parts move together: top line, drawing, arrow, photo. -->
<svelte:element this={href ? 'a' : 'div'} class="tile {tone}" {href}>
	{#if media}
		<span class="media">{@render media()}</span>
	{/if}
	{#if ghost}
		<span class="ghost" aria-hidden="true">{@render ghost()}</span>
	{/if}
	<div class="content">{@render children()}</div>
	{#if href}
		<span class="arrow" aria-hidden="true">↗</span>
	{/if}
</svelte:element>

<style>
	.tile {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		padding: var(--tile-padding, var(--space-5));
		background: var(--panel);
		color: var(--ink);
		text-decoration: none;
	}

	.forest {
		background: var(--forest);
		color: var(--on-forest);
	}

	.content {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--space-2);
	}

	/* White text over a photo: the shade keeps it readable whatever the photo. */
	.photo {
		justify-content: flex-end;
		color: #fff;
	}

	.media,
	.media::after {
		position: absolute;
		inset: 0;
	}

	.media::after {
		background: linear-gradient(
			to top,
			rgb(12 18 8 / 0.85),
			rgb(12 18 8 / 0.45) 45%,
			transparent 80%
		);
		content: "";
	}

	.media :global(img),
	.media :global(.backdrop) {
		width: 100%;
		height: 100%;
	}

	.arrow {
		position: absolute;
		top: var(--space-3);
		right: var(--space-4);
		color: var(--muted);
		font-size: var(--text-s);
	}

	.photo .arrow {
		color: inherit;
		text-shadow: 0 0 4px rgb(0 0 0 / 0.6);
	}

	.forest .arrow {
		color: inherit;
	}

	.ghost {
		position: absolute;
		right: -1.5rem;
		bottom: -2rem;
		color: var(--primary);
		opacity: 0.35;
		pointer-events: none;
	}

	/* No free corner on a phone: the drawing would sit under the text. */
	@media (max-width: 43.99rem) {
		.ghost {
			display: none;
		}
	}

	a::before {
		position: absolute;
		z-index: 1;
		top: 0;
		left: 0;
		width: 100%;
		height: 3px;
		background: var(--primary);
		transform: scaleX(0);
		transform-origin: left;
		content: "";
	}

	a:is(:hover, :focus-visible) {
		&::before {
			transform: none;
		}

		.ghost {
			opacity: 0.6;
		}
	}

	a.panel:hover {
		background: var(--panel-hover);
	}

	@media (prefers-reduced-motion: no-preference) {
		a,
		a::before,
		.arrow,
		.ghost,
		.media > :global(*) {
			transition:
				transform 0.3s ease-out,
				opacity 0.3s ease-out,
				background-color 0.2s;
		}

		.media > :global(*) {
			transition-duration: 0.7s;
		}

		a:is(:hover, :focus-visible) {
			.arrow {
				transform: translate(2px, -2px);
			}

			.ghost {
				transform: scale(1.08);
			}

			.media > :global(*) {
				transform: scale(1.05);
			}
		}
	}
</style>
