import assert from 'node:assert/strict'
import { test } from 'node:test'
import { board } from './board.ts'

const size = { width: 1280, height: 240 }
const pixels = board(size)
const pixel = (x: number, y: number) => {
	const i = (y * size.width + x) * 4
	return [pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0, pixels[i + 3] ?? 0] as const
}

test('draws the same board every time', () => {
	assert.deepEqual(board(size), pixels)
})

test('leaves the flat background showing above the back edge, and covers the board below it', () => {
	// Tips fall every 32 pixels along the top row (a tile's diamond is 32 wide), so 656 is between two.
	assert.equal(pixel(656, 0)[3], 0, 'between two tips at the top edge')
	assert.equal(pixel(640, 200)[3], 255, 'well inside the board')
})
