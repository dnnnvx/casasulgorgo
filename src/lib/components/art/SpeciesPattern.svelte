<script lang="ts">
	import { sprite } from '#lib/art/pixel.ts'
	import type { Species } from '#lib/nature/types.ts'

	/** Wallpaper of species sprites in one tint (currentColor), for behind a page header. */
	let { species }: { species: readonly Species[] } = $props()

	// Sprite pixels per slot; four columns by four rows make one tile, every other row shifted by half a slot.
	const slot = 34
	const columns = 4
	const rows = 4
	const width = slot * columns
	const height = slot * rows

	/** Dark pixels stay solid and pale ones turn faint, so a one-colour sprite keeps its drawing. */
	const strength = (hex: string) => {
		const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
		return (1 - (0.8 * (0.3 * r + 0.59 * g + 0.11 * b)) / 255).toFixed(2)
	}

	let runs = $derived(
		Array.from({ length: columns * rows }, (_, i) => {
			const art = species[i % species.length]?.sprite
			if (!art) {
				return []
			}
			const row = Math.floor(i / columns)
			const w = Math.max(...art.rows.map((r) => r.length))
			const x = (i % columns) * slot + (row % 2) * (slot / 2) + Math.floor((slot / 2 - w) / 2)
			const y = row * slot + Math.floor((slot - art.rows.length) / 2)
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
