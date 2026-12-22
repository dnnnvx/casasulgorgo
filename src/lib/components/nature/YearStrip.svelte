<script lang="ts">
	import { getI18n } from '#lib/i18n/index.ts'
	import { phases } from '#lib/nature/calendar.ts'
	import { phaseLabel } from '#lib/nature/labels.ts'
	import { months } from '#lib/nature/seasons.ts'
	import type { Species } from '#lib/nature/types.ts'
	import PhaseCell from './PhaseCell.svelte'

	/** A species' year as twelve thin segments; current: the month (0-11) to ring. */
	let { species, current }: { species: Species; current?: number | undefined } = $props()
	const i18n = getI18n()
</script>

<!-- Colour only, so it is hidden from screen readers: the species page has the full calendar. -->
<span aria-hidden="true">
	{#each phases(species.calendar) as phase, i (i)}
		<PhaseCell
			{phase}
			size="s"
			current={i === current}
			title="{i18n.m.monthsShort[months[i] ?? 'jan']}: {phaseLabel(i18n.m, species.kind, phase)}"
		/>
	{/each}
</span>

<style>
	span {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		gap: 2px;
	}
</style>
