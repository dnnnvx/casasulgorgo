import { blob, hash, isometric, type Point, polygon } from './iso.ts'
import type { Run } from './pixel.ts'

/*
 * The Polesine as a tabletop board in 2:1 pixel isometric: square tiles, each one grass, a
 * tilled field, a copse or a farmhouse. Deterministic, so every visit (and every test) gets the
 * same board. It sits between the page title and the first panels, so no text is drawn on it.
 */

type Size = { width: number; height: number }
type Rgb = readonly [number, number, number]
type Kind = 'grass' | 'field' | 'trees' | 'house'

const rgb = (hex: string): Rgb => [
	Number.parseInt(hex.slice(1, 3), 16),
	Number.parseInt(hex.slice(3, 5), 16),
	Number.parseInt(hex.slice(5, 7), 16)
]

const grass = [rgb('#c4d88a'), rgb('#b9cf7c')] as const
const fields = [
	[rgb('#b99a6b'), rgb('#a5865a')],
	[rgb('#a9cc6a'), rgb('#97bd5a')],
	[rgb('#e0cf8a'), rgb('#d2bf75')],
	[rgb('#c7ab78'), rgb('#b59866')]
] as const

// World units: one unit is one screen pixel along an axis. The world origin is the canvas's
// top-left corner, so world x runs down-right and world y down-left.
const { ground, at, quad, box } = isometric(0, 0)
/** A tile's side in world units: its diamond is twice that wide and as tall on screen. */
const tile = 16

const tileOf = (x: number, y: number) => [Math.floor(x / tile), Math.floor(y / tile)] as const

/** Screen point of a tile's centre. */
const centreOf = (tx: number, ty: number) => at((tx + 0.5) * tile, (ty + 0.5) * tile)

/** The board's back edge: a tile exists only if its top tip is on the canvas. */
const onBoard = (tx: number, ty: number) => (tx + ty) * tile >= 0

/** Rows along the back edge that hold only flat ground: a tree or roof there would stand out of the canvas. */
const flatRows = 2

function kindOf(tx: number, ty: number): Kind {
	const k = hash(tx * 11, ty * 17)
	if (k < 0.38) {
		return 'field'
	}
	if (tx + ty < flatRows) {
		return 'grass'
	}
	if (k < 0.58) {
		return 'trees'
	}
	return k < 0.65 ? 'house' : 'grass'
}

const bevelLight = rgb('#d3e3a0')
const bevelDark = rgb('#a3bc69')

/** A field's furrows: they run along one axis or the other, chosen per tile, like a patchwork. */
function furrow(tx: number, ty: number, lx: number, ly: number): Rgb {
	const [a, b] = fields[Math.floor(hash(tx, ty * 3) * fields.length)] ?? fields[0]
	const along = hash(ty, tx * 5) > 0.5 ? lx : ly
	const rim = Math.min(lx, ly, tile - lx, tile - ly) < 2
	return rim || Math.floor(along / 2) % 2 ? b : a
}

/** The colour of a tile's top at a world point, with a bevel: lit on the far edges, shaded on the near ones. */
function topAt(x: number, y: number, sx: number, sy: number): Rgb | undefined {
	const [tx, ty] = tileOf(x, y)
	if (!onBoard(tx, ty)) {
		return
	}
	const lx = x - tx * tile
	const ly = y - ty * tile
	const [light, dark] = grass
	if (Math.min(lx, ly) < 1) {
		return bevelLight
	}
	if (Math.max(lx, ly) > tile - 1) {
		return bevelDark
	}
	if (kindOf(tx, ty) === 'field') {
		return furrow(tx, ty, lx, ly)
	}
	return hash(sx, sy) > 0.8 ? dark : light
}

const trunk = (x: number, y: number): Run => ({ x, y: y - 3, w: 1, h: 3, c: '#5b4630' })

/** A copse: a few round trees and a poplar, at fixed spots in the tile, back to front. */
const copse = (tx: number, ty: number): Run[] =>
	[
		[4, 5],
		[11, 4],
		[6, 11],
		[12, 12]
	]
		.filter((_, i) => hash(tx + i, ty * 7) > 0.25)
		.map(([lx = 0, ly = 0]) => at(tx * tile + lx, ty * tile + ly))
		.sort((a, b) => a[1] - b[1])
		.flatMap(([sx, sy], i) => {
			const x = Math.round(sx)
			const y = Math.round(sy)
			const shadow: Run = { x: x - 2, y, w: 6, c: '#93ad62' }
			if ((tx + ty + i) % 4 === 0) {
				return [shadow, trunk(x, y), ...blob(x, y - 9, 2, 6, ['#7fa64a', '#5d8a35', '#456b28'])]
			}
			return [shadow, trunk(x, y), ...blob(x, y - 6, 4, 4, ['#8fb35a', '#6a9440', '#4f752f'])]
		})

/** A farmhouse: cream walls, a red tiled gable roof running along world x. */
function house(tx: number, ty: number): Run[] {
	const x = tx * tile + 4
	const y = ty * tile + 5
	const [w, d, h, rise] = [8, 6, 5, 4]
	const ridge = y + d / 2
	return [
		...box(x, y, 0, w, d, h, { left: '#efe3c4', right: '#d9c9a3' }),
		...quad(
			[
				[x, y, h],
				[x + w, y, h],
				[x + w, ridge, h + rise],
				[x, ridge, h + rise]
			],
			'#a34a32'
		),
		...quad(
			[
				[x, y + d, h],
				[x + w, y + d, h],
				[x + w, ridge, h + rise],
				[x, ridge, h + rise]
			],
			'#c25b3c'
		),
		...polygon(
			[at(x + w, y, h), at(x + w, y + d, h), at(x + w, ridge, h + rise)] as Point[],
			'#e3d4ae'
		),
		// A door and a window on the front wall.
		...quad(
			[
				[x + 2, y + d, 0],
				[x + 3, y + d, 0],
				[x + 3, y + d, 3],
				[x + 2, y + d, 3]
			],
			'#6b4a30'
		),
		...quad(
			[
				[x + 5, y + d, 2],
				[x + 6, y + d, 2],
				[x + 6, y + d, 3],
				[x + 5, y + d, 3]
			],
			'#5d7c93'
		)
	]
}

/** Everything standing on the board, tile by tile from back to front. */
function standing({ width, height }: Size): Run[] {
	const runs: Run[] = []
	// Tiles whose centre lands on the canvas, plus a margin for what stands up out of them.
	const reach = Math.ceil((width + height * 2) / tile) + 2
	for (let depth = 0; depth < reach * 2; depth++) {
		for (let tx = -reach; tx <= reach; tx++) {
			const ty = depth - tx
			const [sx, sy] = centreOf(tx, ty)
			const seen = onBoard(tx, ty) && sx > -tile * 2 && sx < width + tile * 2 && sy < height + tile
			const kind = seen ? kindOf(tx, ty) : 'grass'
			if (kind === 'trees') {
				runs.push(...copse(tx, ty))
			} else if (kind === 'house') {
				runs.push(...house(tx, ty))
			}
		}
	}
	return runs
}

/** RGBA pixels of the board, row by row, ready for an ImageData; off the board stays transparent. */
function board(size: Size): Uint8ClampedArray<ArrayBuffer> {
	const { width, height } = size
	const pixels = new Uint8ClampedArray(width * height * 4)
	const put = (x: number, y: number, [r, g, b]: Rgb) => {
		if (x >= 0 && y >= 0 && x < width && y < height) {
			pixels.set([r, g, b, 255], (y * width + x) * 4)
		}
	}
	for (let sy = 0; sy < height; sy++) {
		for (let sx = 0; sx < width; sx++) {
			const [x, y] = ground(sx, sy)
			const c = topAt(x, y, sx, sy)
			if (c) {
				put(sx, sy, c)
			}
		}
	}
	for (const r of standing(size)) {
		const c = rgb(r.c)
		for (let dy = 0; dy < (r.h ?? 1); dy++) {
			for (let dx = 0; dx < r.w; dx++) {
				put(r.x + dx, r.y + dy, c)
			}
		}
	}
	return pixels
}

export type { Size }
export { board }
