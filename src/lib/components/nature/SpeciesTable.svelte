<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { phases } from '#lib/nature/calendar.ts'
	import { groupPath, phaseLabel, speciesPath } from '#lib/nature/labels.ts'
	import { months } from '#lib/nature/seasons.ts'
	import type { Group, Species } from '#lib/nature/types.ts'
	import StatusBadge from './StatusBadge.svelte'
	import YearStrip from './YearStrip.svelte'

	type Props = {
		sections: readonly { group: Group; species: readonly Species[] }[]
		/** The month (0-11) the activity column describes. */
		month: number
	}

	let { sections, month }: Props = $props()
	const i18n = getI18n()

	const phaseIn = (s: Species, m: number) => phases(s.calendar)[m] ?? 'absent'
</script>

<div class="sheet">
	<table>
		<caption class="visually-hidden">
			{i18n.m.nature.title}
		</caption>
		<thead>
			<tr>
				<th scope="col">{i18n.m.nature.species}</th>
				<th scope="col" class="wide">{i18n.m.months[months[month] ?? 'jan']}</th>
				<th scope="col" class="year">{i18n.m.nature.year}</th>
				<th scope="col" class="wider">{i18n.m.species.size}</th>
				<th scope="col" class="wide">{i18n.m.nature.status}</th>
			</tr>
		</thead>
		{#each sections as { group, species } (group)}
			<tbody>
				<tr>
					<th scope="rowgroup" colspan="5" class="group">
						<a href={i18n.path(groupPath(group))}>{i18n.m.groups[group].name}</a>
						<span>{species.length}</span>
					</th>
				</tr>
				{#each species as s (s.slug)}
					<tr>
						<th scope="row">
							<a href={i18n.path(speciesPath(s))}>
								<span class="sprite"><SpriteIcon art={s.sprite} /></span>
								<span class="names">
									<span class="name">{i18n.t(s.name)}</span>
									<span class="latin">{s.scientificName}</span>
								</span>
							</a>
						</th>
						<td class="wide">
							<span class="phase">
								<span
									class="swatch swatch-{phaseIn(s, month)}"
									style:background-color="var(--phase-{phaseIn(s, month)})"
								></span>
								{phaseLabel(i18n.m, s.kind, phaseIn(s, month))}
							</span>
						</td>
						<td class="year"><YearStrip species={s} current={month} /></td>
						<td class="wider">{i18n.t(s.kind === 'animal' ? s.size : s.height)}</td>
						<td class="wide">
							{#if s.status}
								<StatusBadge status={s.status} />
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		{/each}
	</table>
</div>

<style>
	.sheet {
		overflow: hidden;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-s);
	}

	/* Extra facts join as the screen gets room for them; the species page always has them all. */
	.wide,
	.wider {
		display: none;
	}

	@media (min-width: 52rem) {
		.wide {
			display: table-cell;
		}
	}

	@media (min-width: 68rem) {
		.wider {
			display: table-cell;
		}
	}

	th,
	td {
		padding: var(--space-1) var(--space-3);
		border-top: 1px solid var(--line);
		font-weight: 400;
		text-align: left;
	}

	thead th {
		padding-block: var(--space-2);
		border-top: 0;
		color: var(--muted);
		font-size: var(--text-xs);
		font-weight: 500;
	}

	.group {
		background: var(--surface-2);
		font-weight: 500;
	}

	.group a {
		display: inline-flex;
		align-items: center;
		min-height: 2.25rem;
		color: var(--ink);
	}

	.group span {
		margin-left: var(--space-1);
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}

	[scope="row"] {
		padding: 0;
	}

	/* The link fills its cell, so the whole name area is one big tap target. */
	[scope="row"] a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 3.25rem;
		padding: var(--space-1) var(--space-3);
		color: var(--ink);
		text-decoration: none;
	}

	[scope="row"] a:focus-visible {
		outline-offset: -2px;
	}

	tbody tr:has([scope="row"]):hover {
		background: var(--panel-hover);
	}

	.sprite {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		padding: 3px;
		border-radius: var(--radius-s);
		background: var(--tile);
	}

	.names {
		display: flex;
		flex-direction: column;
		line-height: 1.3;
	}

	.name {
		font-weight: 500;
	}

	[scope="row"] a:hover .name {
		text-decoration: underline;
	}

	.latin {
		color: var(--muted);
		font-size: var(--text-xs);
		font-style: italic;
	}

	.year {
		width: 36%;
	}

	@media (min-width: 52rem) {
		.year {
			width: 11rem;
		}
	}

	.phase {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}

	.swatch {
		flex: none;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 2px;
	}
</style>
