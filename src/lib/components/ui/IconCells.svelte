<script lang="ts">
	import type { IconName } from '#lib/assets/icons.ts'
	import Icon from './Icon.svelte'

	type Props = {
		items: readonly { icon: IconName; title: string; text: string }[]
		/** Cells per row on wide screens; the number of items must fill the rows of 2 as well. */
		columns: 3 | 4
	}

	let { items, columns }: Props = $props()
</script>

<ul class="sheet cells" style:--columns={columns}>
	{#each items as { icon, title, text } (title)}
		<li>
			<Icon name={icon} />
			<div>
				<h3>{title}</h3>
				<p>{text}</p>
			</div>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 40rem) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 64rem) {
		ul {
			grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		}
	}

	li {
		display: flex;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
	}

	li > :global(svg) {
		margin-top: 2px;
		color: var(--primary-ink);
	}

	h3 {
		font-family: var(--font-body);
		font-size: var(--text-m);
		letter-spacing: normal;
		line-height: 1.5;
	}

	p {
		color: var(--muted);
		font-size: var(--text-s);
	}
</style>
