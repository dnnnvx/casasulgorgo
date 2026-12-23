import type { Season } from '#lib/nature/seasons.ts'
import type { Sky } from '#lib/server/weather.ts'

/** What a fact on the home page is about; each topic has its own colour. */
export type FactTopic = 'area' | 'depth' | 'history' | 'protection'

/** A cell coloured by its data: the season, the sky now (night after dusk), or a fact's topic. */
export type Block = Season | `sky-${Sky}` | 'night' | `fact-${FactTopic}`

/**
 * Inline style that paints a cell with its block colour from tokens.css. Text tokens are
 * repointed too, so muted text, links and badges inside stay readable on the fill.
 */
export const blockStyle = (block: Block) => {
	const on = `var(--on-block-${block})`
	return `--block: var(--block-${block}); --ink: ${on}; --muted: ${on}; --primary-ink: ${on}; --chip-bg: transparent`
}
