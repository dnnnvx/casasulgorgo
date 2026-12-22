<script lang="ts">
	import Scene from '#lib/components/art/Scene.svelte'
	import SpeciesPattern from '#lib/components/art/SpeciesPattern.svelte'
	import Highlights from '#lib/components/home/Highlights.svelte'
	import LegendCard from '#lib/components/home/LegendCard.svelte'
	import MonthCell from '#lib/components/home/MonthCell.svelte'
	import VisitTeaser from '#lib/components/home/VisitTeaser.svelte'
	import GroupTiles from '#lib/components/nature/GroupTiles.svelte'
	import PhotoTile from '#lib/components/nature/PhotoTile.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import LiveWeather from '#lib/components/weather/LiveWeather.svelte'
	import { place } from '#lib/config/place.ts'
	import { siteUrl } from '#lib/config/site.ts'
	import { getI18n } from '#lib/i18n/index.ts'
	import { isActive } from '#lib/nature/calendar.ts'
	import { catalog, speciesOfDay } from '#lib/nature/catalog.ts'
	import { groups } from '#lib/nature/groups.ts'
	import { daily } from '#lib/nature/seasons.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	// The wallpaper follows the year: up to 24 of the species active this month.
	let inSeason = $derived(
		daily(
			catalog.filter((s) => isActive(s, data.today.month)),
			data.today,
			24
		)
	)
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

<div class="top">
	<div class="pattern"><SpeciesPattern species={inSeason} /></div>
	<section class="wrap intro">
		<h1>{i18n.m.home.heading}</h1>
		<p class="lead">{i18n.m.home.lead}</p>
	</section>
	<div class="wrap">
		<div class="sheet cells now">
			<LiveWeather weather={data.weather} />
			<MonthCell month={data.today.month} />
			<div class="of-the-day">
				<PhotoTile species={speciesOfDay(data.today)} label={i18n.m.home.ofTheDay} />
			</div>
		</div>
	</div>
</div>

<section class="wrap section reveal" aria-labelledby="highlights">
	<SectionHeading id="highlights" title={i18n.m.home.highlights} />
	<Highlights day={data.today} />
</section>

<section class="wrap section reveal" aria-labelledby="groups">
	<SectionHeading
		id="groups"
		title={i18n.m.home.groupsTitle}
		action={{ href: i18n.path('/nature'), label: i18n.m.common.seeAll }}
	/>
	<GroupTiles {groups} />
</section>

<section class="wrap section reveal" aria-labelledby="about">
	<SectionHeading id="about" title={i18n.m.home.aboutTitle} />
	<div class="sheet cells gorgo">
		<div class="wide scene"><Scene label={i18n.m.home.scene} /></div>
		{#each i18n.m.home.facts as fact (fact.value)}
			<div class="fact">
				<p class="value">{fact.value}</p>
				<p class="muted">{fact.label}</p>
			</div>
		{/each}
		<div class="wide">
			<Tile>
				<h3>{i18n.m.home.originTitle}</h3>
				<p>{i18n.m.home.origin}</p>
			</Tile>
		</div>
		<div class="wide">
			<LegendCard title={i18n.m.home.legendTitle} text={i18n.m.home.legend} />
		</div>
		<div class="single">
			<Tile href={i18n.path('/about')}>
				<h3>{i18n.m.nav.about}</h3>
				<p class="muted">{i18n.m.home.about}</p>
			</Tile>
		</div>
		<div class="single"><VisitTeaser /></div>
	</div>
	<p class="draft"><Icon name="info" size={16} /> {i18n.m.common.draft}</p>
</section>

<style>
	/* A wallpaper that dissolves into the page behind the data. */
	.top {
		position: relative;
		isolation: isolate;
		background: linear-gradient(var(--meadow), var(--bg) 30rem);
	}

	.pattern {
		position: absolute;
		z-index: -1;
		inset: 0 0 auto;
		height: 30rem;
		/* Weaker in the dark, where light sprites under light text would cost it its contrast. */
		color: light-dark(var(--primary-ink), color-mix(in srgb, var(--primary-ink) 60%, transparent));
		opacity: 0.55;
		/* Fades downwards, and stays fainter on the left, under the text. */
		mask-image:
			linear-gradient(#000 25%, transparent),
			linear-gradient(to right, rgb(0 0 0 / 0.5) 30%, #000 70%);
		mask-composite: intersect;
	}

	.intro {
		padding-block: var(--space-7);
	}

	h1 {
		max-width: 14em;
		font-size: var(--text-3xl);
		line-height: 1.05;
	}

	.lead {
		max-width: 34rem;
		margin-top: var(--space-3);
		font-size: var(--text-l);
		text-wrap: pretty;
	}

	@media (min-width: 44rem) {
		.now {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.of-the-day {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 64rem) {
		h1 {
			font-size: var(--text-5xl);
		}

		.now {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.of-the-day {
			grid-column: auto;
		}
	}

	/* Same proportions as the drawing's frame. */
	.scene {
		position: relative;
		aspect-ratio: 208 / 138;
	}

	/* It has daylight colours, so dark mode shades it. */
	.scene::after {
		position: absolute;
		inset: 0;
		background: light-dark(transparent, rgb(12 20 24 / 0.35));
		content: "";
	}

	.gorgo {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.wide,
	.single {
		grid-column: 1 / -1;
	}

	@media (min-width: 44rem) {
		.single {
			grid-column: auto;
		}
	}

	@media (min-width: 64rem) {
		.gorgo {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.wide {
			grid-column: span 2;
		}

		.scene {
			grid-row: span 3;
			/* As tall as the cells beside it: a fixed ratio would stop it from stretching. */
			aspect-ratio: auto;
		}
	}

	.fact {
		padding: var(--space-5);
	}

	.value {
		font-size: var(--text-2xl);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		line-height: 1.2;
	}

	h3 {
		font-size: var(--text-xl);
	}

	.muted {
		color: var(--muted);
		font-size: var(--text-s);
	}

	.draft {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-top: var(--space-4);
		color: var(--muted);
		font-size: var(--text-s);
	}
</style>
