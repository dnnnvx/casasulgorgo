<script lang="ts">
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { speciesPath } from '#lib/nature/labels.ts'
	import type { Species } from '#lib/nature/types.ts'

	/** Species side by side; the row scrolls sideways when they don't fit. */
	let { species, label }: { species: readonly Species[]; label: string } = $props()
	const i18n = getI18n()
</script>

<section aria-labelledby="strip">
	<h2 id="strip" class="overline">{label}</h2>
	<ul>
		{#each species as s (s.slug)}
			<li>
				<a href={i18n.path(speciesPath(s))}>
					<span class="sprite"><SpriteIcon art={s.sprite} /></span>
					{i18n.t(s.name)}
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	h2 {
		padding: var(--space-3) var(--space-4) 0;
	}

	ul {
		display: flex;
		margin: 0;
		padding: var(--space-2);
		overflow-x: auto;
		list-style: none;
		scrollbar-width: thin;
	}

	li {
		flex: 1 0 5.5rem;
	}

	a {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-2) var(--space-1);
		border-radius: var(--radius-s);
		color: var(--ink);
		font-size: var(--text-xs);
		font-weight: 500;
		line-height: 1.25;
		text-align: center;
		text-decoration: none;
	}

	a:hover {
		background: var(--panel-hover);
	}

	.sprite {
		width: 2.5rem;
		height: 2.5rem;
		padding: var(--space-1);
		border-radius: var(--radius-s);
		background: var(--tile);
	}
</style>
