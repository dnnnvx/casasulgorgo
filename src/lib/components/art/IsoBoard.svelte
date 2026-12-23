<script lang="ts" module>
	/*
	 * Every page shows the same board, so it is drawn once per visit: later pages paint it in the
	 * same frame they mount, instead of flashing an empty canvas until the browser is idle again.
	 */
	let drawn: ImageData | undefined
</script>

<script lang="ts">
	import type { Attachment } from 'svelte/attachments'
	import { board } from '#lib/art/board.ts'

	/**
	 * The Polesine as a tabletop board behind a page header, painted on a canvas once the page is
	 * idle. A canvas, not SVG: the board is thousands of pixel runs, which as markup would add
	 * hundreds of kilobytes to every page. Until it paints (or without JS) the page shows through.
	 */
	const size = { width: 1280, height: 240 }

	const paint: Attachment<HTMLCanvasElement> = (canvas) => {
		const draw = () => {
			drawn ??= new ImageData(board(size), size.width)
			canvas.getContext('2d')?.putImageData(drawn, 0, 0)
		}
		if (drawn) {
			draw()
			return
		}
		// After the page has settled, so the 30-odd ms of drawing never delays the first paint.
		if ('requestIdleCallback' in globalThis) {
			const handle = requestIdleCallback(draw, { timeout: 1000 })
			return () => cancelIdleCallback(handle)
		}
		const handle = setTimeout(draw, 0)
		return () => clearTimeout(handle)
	}
</script>

<canvas width={size.width} height={size.height} aria-hidden="true" {@attach paint}></canvas>

<style>
	/* Two screen pixels per board pixel, kept square and sharp; centred, cropped on both sides. */
	canvas {
		position: relative;
		left: 50%;
		display: block;
		translate: -50%;
		width: 2560px;
		height: 480px;
		image-rendering: pixelated;
	}
</style>
