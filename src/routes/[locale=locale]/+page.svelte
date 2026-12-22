<script lang="ts">
	import Scene from '#lib/components/art/Scene.svelte'
	import LegendCard from '#lib/components/home/LegendCard.svelte'
	import MonthCell from '#lib/components/home/MonthCell.svelte'
	import SpeciesOfDay from '#lib/components/home/SpeciesOfDay.svelte'
	import VisitTeaser from '#lib/components/home/VisitTeaser.svelte'
	import WeatherCell from '#lib/components/home/WeatherCell.svelte'
	import GroupTiles from '#lib/components/nature/GroupTiles.svelte'
	import SpeciesStrip from '#lib/components/nature/SpeciesStrip.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte'
	import { place } from '#lib/config/place.ts'
	import { siteUrl } from '#lib/config/site.ts'
	import { getI18n } from '#lib/i18n/index.ts'
	import { catalog, isHighlight } from '#lib/nature/catalog.ts'
	import { groups } from '#lib/nature/groups.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	let highlights = $derived(catalog.filter((s) => isHighlight(s, data.today.month)))
</script>

<Seo
	title={i18n.m.home.title}
	description={i18n.m.site.description}
	jsonLd={{
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				name: i18n.m.site.name,
				url: `${siteUrl}${i18n.path()}`,
				inLanguage: i18n.locale,
				description: i18n.m.site.description
			},
			{
				'@type': ['TouristAttraction', 'BodyOfWater'],
				name: place.name,
				alternateName: 'Gorghi di Trecenta',
				description: i18n.m.site.description,
				url: `${siteUrl}${i18n.path()}`,
				geo: { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lon },
				address: {
					'@type': 'PostalAddress',
					addressLocality: 'Trecenta',
					addressRegion: 'Rovigo, Veneto',
					addressCountry: 'IT'
				},
				containedInPlace: { '@type': 'Place', name: 'Polesine' },
				isAccessibleForFree: true
			}
		]
	}}
/>

<section class="hero">
	<div class="wrap intro">
		<h1>{i18n.m.home.heading}</h1>
		<p class="lead">{i18n.m.home.lead}</p>
	</div>
	<div class="scene"><Scene label={i18n.m.home.scene} withSky={false} /></div>
</section>

<div class="wrap now">
	<div class="sheet cells">
		{#if 'ready' in data.weather}
			<WeatherCell reading={data.weather.ready} />
		{:else}
			{#await data.weather.pending}
				<WeatherCell reading={undefined} />
			{:then late}
				<!-- biome-ignore lint/correctness/noUndeclaredVariables: Biome does not see variables declared by {:then} -->
				<WeatherCell reading={late} />
			{/await}
		{/if}
		<MonthCell month={data.today.month} />
		{#if highlights.length}
			<div class="strip"><SpeciesStrip species={highlights} label={i18n.m.home.highlights} /></div>
		{/if}
		<div class="of-the-day"><SpeciesOfDay day={data.today} /></div>
	</div>
</div>

<section class="wrap section reveal" aria-labelledby="groups">
	<SectionHeading
		id="groups"
		title={i18n.m.home.groupsTitle}
		action={{ href: i18n.path('/nature'), label: i18n.m.common.seeAll }}
	/>
	<GroupTiles {groups} />
</section>

<section class="wrap section about reveal" aria-labelledby="about">
	<h2 id="about">{i18n.m.home.aboutTitle}</h2>
	<dl class="sheet cells facts">
		{#each i18n.m.home.facts as fact (fact.value)}
			<div>
				<dt>{fact.value}</dt>
				<dd>{fact.label}</dd>
			</div>
		{/each}
	</dl>
	<div class="text">
		<p>{i18n.m.home.origin}</p>
		<p>{i18n.m.home.about}</p>
	</div>
	<div class="pair">
		<LegendCard title={i18n.m.home.legendTitle} text={i18n.m.home.legend} />
		<VisitTeaser />
	</div>
	<p class="draft"><Icon name="info" size={16} /> {i18n.m.common.draft}</p>
</section>

<style>
	.hero {
		position: relative;
		overflow: hidden;
		background: var(--primary);
		color: var(--on-primary);
	}

	.intro {
		position: relative;
		z-index: 1;
		padding-block: var(--space-5) var(--space-3);
	}

	h1 {
		font-size: var(--text-3xl);
		line-height: 1.05;
	}

	.lead {
		max-width: 28rem;
		margin-top: var(--space-2);
	}

	.scene {
		height: 9rem;
	}

	/* Wide enough for the land to sit beside the text instead of under it. */
	@media (min-width: 44rem) {
		.intro {
			display: flex;
			flex-direction: column;
			justify-content: center;
			min-height: 17rem;
			padding-bottom: var(--space-7);
		}

		h1,
		.lead {
			max-width: 45%;
		}

		.scene {
			position: absolute;
			inset: 0 0 0 auto;
			width: 55%;
			height: auto;
		}
	}

	/* Overlaps the hero, so the live data reads as part of the first screen. */
	.now {
		position: relative;
		z-index: 1;
		margin-top: calc(-1 * var(--space-5));
	}

	.of-the-day {
		order: 1;
	}

	@media (min-width: 44rem) {
		.now .cells {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.strip,
		.of-the-day {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 64rem) {
		.now .cells {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.of-the-day {
			grid-column: auto;
			order: 0;
		}

		.strip {
			order: 1;
		}
	}

	.about {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.about h2 {
		font-size: var(--text-2xl);
	}

	.facts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
	}

	.facts div {
		padding: var(--space-4);
	}

	.facts dt {
		font-size: var(--text-xl);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		line-height: 1.2;
	}

	.facts dd {
		margin: var(--space-1) 0 0;
		color: var(--muted);
		font-size: var(--text-s);
	}

	.text,
	.pair {
		display: grid;
		gap: var(--space-3) var(--card-gap);
	}

	@media (min-width: 52rem) {
		.facts {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.text {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.pair {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
	}

	.draft {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--muted);
		font-size: var(--text-s);
	}
</style>
