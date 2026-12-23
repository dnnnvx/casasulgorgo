<script lang="ts">
	import type { Attachment } from 'svelte/attachments'
	import { sprite } from '#lib/art/pixel.ts'
	import type { Species } from '#lib/nature/types.ts'
	import Pixels from './Pixels.svelte'

	/**
	 * A row of species sprites walking sideways, under a page header.
	 * Each row is one repeating SVG tile moved by exactly its own width, so the loop has no seam.
	 */
	let { species, paused = false }: { species: readonly Species[]; paused?: boolean } = $props()

	// In sprite pixels: a slot fits every sprite but the herons, which would stand out of the row.
	const slot = { w: 28, h: 20 }
	const rows = [{ scale: 3, seconds: 70, offset: 0 }]

	let drawn = $derived(species.filter((s) => s.sprite && s.sprite.rows.length <= slot.h))

	/** One tile of a row: every species once, in an order shifted per row so the rows never line up. */
	const tileOf = (offset: number) =>
		drawn.flatMap((_, i) => {
			const art = drawn[(i + offset * 3) % drawn.length]?.sprite
			if (!art) {
				return []
			}
			const w = Math.max(...art.rows.map((r) => r.length))
			// Standing on the row's ground line, centred in the slot.
			return sprite(art, i * slot.w + Math.floor((slot.w - w) / 2), slot.h - art.rows.length)
		})

	let offscreen = $state(false)
	// Nobody sees it once scrolled away: stop it rather than keep the compositor busy.
	const whileVisible: Attachment<HTMLElement> = (node) => {
		const observer = new IntersectionObserver(([entry]) => {
			offscreen = !entry?.isIntersecting
		})
		observer.observe(node)
		return () => observer.disconnect()
	}
	const id = $props.id()
</script>

<div class="parade" class:paused={paused || offscreen} {@attach whileVisible}>
	{#if drawn.length}
		{#each rows as row, r (r)}
			{@const tile = drawn.length * slot.w * row.scale}
			<div
				class="row"
				class:reverse={r % 2 === 1}
				style:--tile="{tile}px"
				style:--seconds="{row.seconds}s"
				style:height="{slot.h * row.scale}px"
			>
				<svg aria-hidden="true" shape-rendering="crispEdges">
					<defs>
						<pattern
							id="{id}-row-{r}"
							width={drawn.length * slot.w}
							height={slot.h}
							patternUnits="userSpaceOnUse"
							patternTransform="scale({row.scale})"
						>
							<Pixels runs={tileOf(row.offset)} />
						</pattern>
					</defs>
					<rect width="100%" height="100%" fill="url(#{id}-row-{r})" />
				</svg>
			</div>
		{/each}
	{/if}
</div>

<style>
	.parade {
		overflow: hidden;
	}

	.row {
		/* One tile wider than the screen, so a tile can slide out on one side as its copy comes in. */
		width: calc(100% + var(--tile));
		filter: drop-shadow(0 2px 0 rgb(58 46 32 / 0.25));
	}

	.row svg {
		display: block;
		width: 100%;
		height: 100%;
	}

	@media (prefers-reduced-motion: no-preference) {
		.row {
			animation: slide var(--seconds) linear infinite;
		}

		.reverse {
			animation-direction: reverse;
		}

		.paused .row {
			animation-play-state: paused;
		}
	}

	/* Moved by a transform only: the browser slides the painted row without laying anything out again. */
	@keyframes slide {
		to {
			transform: translateX(calc(-1 * var(--tile)));
		}
	}
</style>
