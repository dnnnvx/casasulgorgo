<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { getI18n } from '#lib/i18n/index.ts'

	const i18n = getI18n()
</script>

<Tile href={i18n.path('/visit')} tone="forest">
	<h3>{i18n.m.home.visitTitle}</h3>
	<ul>
		{#each i18n.m.home.visitPoints as point (point)}
			<li><Icon name="check" size={16} /> {point}</li>
		{/each}
	</ul>
	<p>{i18n.m.home.plan}</p>
</Tile>

<style>
	h3 {
		font-size: var(--text-xl);
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-s);
	}

	li {
		display: flex;
		gap: var(--space-2);
	}

	li :global(svg) {
		margin-top: 3px;
		color: var(--primary);
	}

	p {
		margin-top: auto;
		padding-top: var(--space-2);
		color: var(--primary);
		font-size: var(--text-s);
		font-weight: 500;
	}
</style>
