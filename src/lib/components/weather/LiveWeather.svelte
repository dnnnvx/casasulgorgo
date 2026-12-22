<script lang="ts">
	import type { Inline, Reading } from '#lib/server/cached.ts'
	import type { Weather } from '#lib/server/weather.ts'
	import WeatherCell from './WeatherCell.svelte'

	/** The weather from a page's load function, whether it came with the page or follows later. */
	let { weather }: { weather: Inline<Reading<Weather> | null> } = $props()
</script>

{#if 'ready' in weather}
	<WeatherCell reading={weather.ready} />
{:else}
	{#await weather.pending}
		<WeatherCell reading={undefined} />
	{:then late}
		<!-- biome-ignore lint/correctness/noUndeclaredVariables: Biome does not see variables declared by {:then} -->
		<WeatherCell reading={late} />
	{/await}
{/if}
