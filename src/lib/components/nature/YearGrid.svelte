<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { phaseLabel, type YearRow } from '#lib/nature/labels.ts'
	import { months, seasonOf } from '#lib/nature/seasons.ts'
	import PhaseCell from './PhaseCell.svelte'

	type Props = {
		rows: readonly YearRow[]
		caption: string
		/** Highlights this month (0 = January). */
		current?: number | undefined
		/** Hide the label column, for a single species. */
		bare?: boolean
	}

	let { rows, caption, current, bare = false }: Props = $props()
	const i18n = getI18n()
</script>

<div class="grid">
	<table class:bare>
		<caption class="visually-hidden">
			{caption}
		</caption>
		<thead>
			<tr>
				{#if !bare}
					<td class="label-col"></td>
				{/if}
				{#each months as month, i (month)}
					<th
						scope="col"
						class:current={i === current}
						style:--season="var(--{seasonOf(i)})"
						title={i18n.m.months[month]}
					>
						<span aria-hidden="true">
							{i18n.m.monthsShort[month].slice(0, 1)}<span class="rest"
								>{i18n.m.monthsShort[month].slice(1)}</span
							>
						</span>
						<span class="visually-hidden">{i18n.m.months[month]}</span>
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.key)}
				<tr>
					{#if !bare}
						<th scope="row">
							<a href={row.href}>
								{#if row.species}
									<span class="sprite"><SpriteIcon art={row.species.sprite} /></span>
								{/if}
								<span class="name">{row.label}</span>
							</a>
						</th>
					{/if}
					{#each row.phases as phase, i (i)}
						{@const label = phaseLabel(i18n.m, row.kind, phase)}
						<td title={label}>
							<PhaseCell {phase} current={i === current} />
							<span class="visually-hidden">{label}</span>
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	/* Holds the visually hidden labels, which are absolutely placed. */
	.grid {
		position: relative;
	}

	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 2px 3px;
		table-layout: fixed;
	}

	thead th {
		padding: 0 0 var(--space-1);
		border-top: 4px solid var(--season);
		border-radius: 2px;
		color: var(--muted);
		font-size: var(--text-xs);
		font-weight: 600;
		text-align: center;
	}

	/*
	 * The months stay in view down a long list. Sticky only works while no ancestor has overflow
	 * hidden or auto: that ancestor would become the scroller it sticks to.
	 */
	table:not(.bare) thead > tr > * {
		position: sticky;
		top: calc(var(--header-height) + 1px);
		z-index: 2;
		background: var(--panel);
		/* Covers the gaps between the cells and this month's 3px ring, which would show through. */
		box-shadow: 0 0 0 3px var(--panel);
	}

	thead th.current {
		color: var(--ink);
	}

	.label-col {
		width: 8.5rem;
	}

	.rest {
		display: none;
	}

	@media (min-width: 44rem) {
		.label-col {
			width: 13rem;
		}

		.rest {
			display: inline;
		}
	}

	tbody th {
		padding-right: var(--space-2);
		font-weight: 500;
		text-align: left;
	}

	tbody th a {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--ink);
		font-size: var(--text-s);
		text-decoration: none;
	}

	.name {
		font-size: var(--text-xs);
		line-height: 1.15;
	}

	@media (min-width: 44rem) {
		.name {
			font-size: var(--text-s);
		}
	}

	tbody th a:hover .name {
		text-decoration: underline;
	}

	.sprite {
		flex: none;
		width: 1.6rem;
		padding: 2px;
		border-radius: 6px;
		background: var(--tile);
	}

	td {
		padding: 0;
		height: 1.25rem;
	}
</style>
