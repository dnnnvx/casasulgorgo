<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import Backdrop from '#lib/components/ui/Backdrop.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { inGroup } from '#lib/nature/catalog.ts'
	import { groupPath } from '#lib/nature/labels.ts'
	import type { Group } from '#lib/nature/types.ts'

	/** One tile per group: its habitat backdrop with the first species, name and count. */
	let { groups }: { groups: readonly Group[] } = $props()
	const i18n = getI18n()
</script>

<ul class="sheet cells">
	{#each groups as group (group)}
		{@const members = inGroup(group)}
		<li>
			<a href={i18n.path(groupPath(group))}>
				<span class="art">
					<Backdrop theme={group}>
						{#if members[0]}
							<span class="sprite"><SpriteIcon art={members[0].sprite} /></span>
						{/if}
					</Backdrop>
				</span>
				<span class="name">{i18n.m.groups[group].name}</span>
				<span class="count">{i18n.m.common.species(members.length)}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	/* Nine groups: three rows of three, or one row, so the last row is never short. */
	ul {
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 60rem) {
		ul {
			grid-template-columns: repeat(9, minmax(0, 1fr));
		}
	}

	a {
		display: flex;
		flex-direction: column;
		align-items: center;
		height: 100%;
		padding: var(--space-3) var(--space-1);
		color: var(--ink);
		text-align: center;
		text-decoration: none;
	}

	a:hover {
		background: var(--panel-hover);
	}

	.art {
		margin-bottom: var(--space-2);
		width: 3rem;
		height: 3rem;
		overflow: hidden;
		border-radius: var(--radius-s);
	}

	.art :global(.backdrop) {
		height: 100%;
	}

	.sprite {
		display: grid;
		place-items: center;
		height: 100%;
		padding: var(--space-2);
	}

	.sprite :global(svg) {
		filter: drop-shadow(0 1px 0 rgb(0 0 0 / 0.12));
	}

	.name {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-size: var(--text-s);
		font-weight: 600;
		line-height: 1.2;
	}

	.count {
		color: var(--muted);
		font-size: var(--text-s);
	}
</style>
