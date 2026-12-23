<script lang="ts">
	import type { IconName } from '#lib/assets/icons.ts'
	import Icon from '#lib/components/ui/Icon.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { localeTags } from '#lib/i18n/locales.ts'
	import type { Reading } from '#lib/server/cached.ts'
	import type { Sky, Weather } from '#lib/server/weather.ts'
	import { type Block, blockStyle } from '#lib/styles/block.ts'

	/** The weather now; null when there is none, undefined while it is still on its way. */
	let { reading }: { reading: Reading<Weather> | null | undefined } = $props()
	const i18n = getI18n()

	const icons: Record<Sky, IconName> = {
		clear: 'sun',
		cloudy: 'cloud',
		overcast: 'cloud',
		fog: 'fog',
		drizzle: 'rain',
		rain: 'rain',
		snow: 'snow',
		storm: 'storm'
	}

	let weather = $derived(reading?.value)
	let sky = $derived(weather?.sky)
	// Painted like the sky outside: night after dusk whatever the sky, the plain panel while waiting.
	const blockOf = (now: Weather | undefined): Block | undefined => {
		if (!now) {
			return undefined
		}
		if (!now.isDay) {
			return 'night'
		}
		return now.sky ? `sky-${now.sky}` : undefined
	}
	let block = $derived(blockOf(weather))
	let icon = $derived<IconName>(
		sky === 'clear' && !weather?.isDay ? 'moon' : icons[sky ?? 'cloudy']
	)
	// The gorgo's own time zone, so the server and every visitor print the same hour.
	let clock = $derived(
		new Intl.DateTimeFormat(localeTags[i18n.locale], {
			timeZone: 'Europe/Rome',
			hour: '2-digit',
			minute: '2-digit'
		})
	)
	let details = $derived([
		{ label: i18n.m.weather.humidity, value: weather && `${Math.round(weather.humidity)}%` },
		{ label: i18n.m.weather.wind, value: weather && `${Math.round(weather.wind)} km/h` },
		{ label: i18n.m.times.dawn, value: weather && clock.format(weather.sunrise) },
		{ label: i18n.m.times.dusk, value: weather && clock.format(weather.sunset) }
	])
</script>

<section
	aria-labelledby="weather"
	aria-busy={reading === undefined}
	style={block && blockStyle(block)}
>
	<header>
		<h2 id="weather" class="overline">{i18n.m.weather.title}</h2>
		<p class="source">
			{#if reading}
				{i18n.m.weather.at(clock.format(reading.at))}
				·
			{/if}
			<a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a>
		</p>
	</header>
	{#if reading === null}
		<p class="missing">{i18n.m.weather.unavailable}</p>
	{:else}
		<div class="now">
			<Icon name={icon} size={32} />
			<p class="temperature">{weather ? Math.round(weather.temperature) : '–'}°</p>
			<p class="sky">
				{#if sky}
					<span>{i18n.m.weather.sky[sky]}</span>
				{/if}
				<span class="feels">
					{weather
						? i18n.m.weather.feelsLike(Math.round(weather.feelsLike))
						: i18n.m.weather.loading}
				</span>
			</p>
		</div>
		<dl>
			{#each details as { label, value } (label)}
				<div>
					<dt>{label}</dt>
					<dd>{value ?? '–'}</dd>
				</div>
			{/each}
		</dl>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		/* The height of a full reading, so nothing moves when it arrives late. */
		min-height: 10rem;
		padding: var(--space-4);
		background: var(--block, var(--panel));
		color: var(--ink);
	}

	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.source,
	.source a {
		color: var(--muted);
		font-size: var(--text-xs);
	}

	.now {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.temperature {
		font-size: var(--text-3xl);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.sky {
		display: flex;
		flex-direction: column;
		font-weight: 500;
		line-height: 1.35;
	}

	.feels,
	.missing {
		color: var(--muted);
		font-size: var(--text-s);
		font-weight: 400;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(4, auto);
		justify-content: space-between;
		gap: var(--space-2);
		margin: auto 0 0;
	}

	dt {
		color: var(--muted);
		font-size: var(--text-xs);
	}

	dd {
		margin: 0;
		font-size: var(--text-s);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}
</style>
