<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import Backdrop from '#lib/components/ui/Backdrop.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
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
			<Tile href={i18n.path(groupPath(group))}>
				<span class="art">
					<Backdrop theme={group}>
						{#if members[0]}
							<span class="sprite"><SpriteIcon art={members[0].sprite} /></span>
						{/if}
					</Backdrop>
				</span>
				<span class="name">{i18n.m.groups[group].name}</span>
				<span class="count">{i18n.m.common.species(members.length)}</span>
			</Tile>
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

	li {
		--tile-padding: 0;
	}

	.art {
		height: 6rem;
	}

	.art :global(.backdrop) {
		height: 100%;
	}

	.sprite {
		display: block;
		width: 4rem;
		margin: var(--space-4) auto 0;
	}

	@media (prefers-reduced-motion: no-preference) {
		.sprite {
			transition: transform 0.3s ease-out;
		}

		li:hover .sprite {
			transform: translateY(-4px);
		}
	}

	.name,
	.count {
		padding-inline: var(--space-3);
	}

	.name {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-size: var(--text-s);
		font-weight: 500;
		line-height: 1.25;
	}

	.count {
		margin-top: auto;
		padding-bottom: var(--space-3);
		color: var(--muted);
		font-size: var(--text-s);
	}
</style>
