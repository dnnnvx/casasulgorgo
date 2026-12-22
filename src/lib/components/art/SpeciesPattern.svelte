<script lang="ts">
	import { sprite } from '#lib/art/pixel.ts'
	import type { Species } from '#lib/nature/types.ts'

	/** Wallpaper of species sprites in one tint (currentColor), for behind a page header. */
	let { species }: { species: readonly Species[] } = $props()

	// In sprite pixels: just over the size of the sprites, so they sit close without touching.
	const slot = { w: 22, h: 18 }
	const columns = 6
	const rows = 4
	const width = slot.w * columns
	const height = slot.h * rows

	/** Dark pixels stay solid and pale ones turn faint, so a one-colour sprite keeps its drawing. */
	const strength = (hex: string) => {
		const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
		return (1 - (0.8 * (0.3 * r + 0.59 * g + 0.11 * b)) / 255).toFixed(2)
	}

	// Taller ones (the herons) would be cut at the top edge and run into the row below.
	let fitting = $derived(species.filter((s) => s.sprite && s.sprite.rows.length < slot.h))

	let runs = $derived(
		Array.from({ length: columns * rows }, (_, i) => {
			const art = fitting[i % fitting.length]?.sprite
			if (!art) {
				return []
			}
			const row = Math.floor(i / columns)
			const w = Math.max(...art.rows.map((r) => r.length))
			// Every other row shifts by half a slot, like bricks.
			const x = (i % columns) * slot.w + (row % 2) * (slot.w / 2) + Math.floor((slot.w - w) / 2)
			const y = row * slot.h + Math.floor((slot.h - art.rows.length) / 2)
			// A sprite crossing the tile's side is drawn again on the other side, or the tile would cut it.
			return [x - width, x, x + width]
				.filter((left) => left < width && left + w > 0)
				.flatMap((left) => sprite(art, left, y))
		}).flat()
	)
	const id = $props.id()
</script>

<svg aria-hidden="true" shape-rendering="crispEdges">
	<defs>
		<pattern
			id="{id}-tile"
			{width}
			{height}
			patternUnits="userSpaceOnUse"
			patternTransform="scale(3)"
		>
			{#each runs as r, i (i)}
				<rect x={r.x} y={r.y} width={r.w} height="1" opacity={strength(r.c)} />
			{/each}
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill="url(#{id}-tile)" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		fill: currentColor;
	}
</style>
