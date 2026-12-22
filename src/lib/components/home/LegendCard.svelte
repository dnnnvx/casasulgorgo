<script lang="ts">
	/** The legend on a moonless night: the whole card is the scene, with the text on top. */
	let { title, text }: { title: string; text: string } = $props()

	const stars = [
		[6, 6, 0.4],
		[17, 3, 0.5],
		[29, 8, 0.35],
		[41, 4, 0.45],
		[52, 9, 0.4],
		[61, 3, 0.35],
		[70, 7, 0.5],
		[80, 4, 0.4],
		[88, 9, 0.35],
		[95, 5, 0.5]
	] as const
</script>

<section>
	<svg class="sky" viewBox="0 0 100 12" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
		{#each stars as [x, y, r] (`${x}-${y}`)}
			<circle cx={x} cy={y} {r} />
		{/each}
	</svg>
	<div class="text">
		<h3>{title}</h3>
		<p>{text}</p>
	</div>
</section>

<style>
	/* Stars in a strip above the text, so they never cross it. */
	section {
		position: relative;
		height: 100%;
		padding: 5rem var(--space-5) var(--space-5);
		background: linear-gradient(170deg, var(--night-from), var(--night-to));
		color: var(--on-forest);
	}

	.sky {
		position: absolute;
		inset: 0 0 auto;
		width: 100%;
		height: 4.5rem;
		fill: rgb(255 255 255 / 0.6);
	}

	.text {
		max-width: 38rem;
	}

	h3 {
		margin-bottom: var(--space-2);
		font-size: var(--text-xl);
	}

	p {
		opacity: 0.9;
	}
</style>
