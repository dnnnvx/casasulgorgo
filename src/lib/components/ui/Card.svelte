<script lang="ts">
	import type { Snippet } from 'svelte'

	type Props = {
		children: Snippet
		/** Makes the whole card a link. */
		href?: string | undefined
		tone?: 'surface' | 'soft' | 'primary' | 'forest'
		padding?: 's' | 'm'
	}

	let { children, href, tone = 'surface', padding = 'm' }: Props = $props()
</script>

{#if href}
	<a class="card sheet link {tone} {padding}" {href}>{@render children()}</a>
{:else}
	<div class="card sheet {tone} {padding}">{@render children()}</div>
{/if}

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-width: 0;
		color: var(--ink);
		text-decoration: none;
	}

	.m {
		padding: var(--space-4);
	}

	.s {
		padding: var(--space-3);
	}

	.surface {
		--chip-bg: var(--chip-on-panel);
	}

	.soft {
		--edge: light-dark(#bccb8a, #4a5c2a);
		--fill: var(--primary-soft);
	}

	.primary {
		--edge: #7f9638;
		--fill: var(--primary);
		color: var(--on-primary);
	}

	.forest {
		--edge: var(--forest-edge);
		--fill: var(--forest);
		color: var(--on-forest);
	}

	.link.surface:hover {
		--fill: var(--panel-hover);
	}
</style>
