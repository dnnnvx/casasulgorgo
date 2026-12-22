<script lang="ts">
	import Scene from '#lib/components/art/Scene.svelte'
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
	import { speciesOfDay } from '#lib/nature/catalog.ts'
	import { groups } from '#lib/nature/groups.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()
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
	<div class="scene"><Scene label={i18n.m.home.scene} withSky={false} /></div>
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
		<div class="wide tall">
			<Tile>
				{#snippet ghost()}
					<Icon name="ripple" size={150} />
				{/snippet}
				<h3>{i18n.m.home.originTitle}</h3>
				<p class="origin">{i18n.m.home.origin}</p>
			</Tile>
		</div>
		{#each i18n.m.home.facts as fact (fact.value)}
			<div class="fact">
				<p class="value">{fact.value}</p>
				<p class="muted">{fact.label}</p>
			</div>
		{/each}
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
	/* The sky starts at the top of the page and dissolves into it behind the data. */
	.top {
		position: relative;
		isolation: isolate;
		background: linear-gradient(var(--sky), var(--bg) 32rem);
	}

	.scene {
		position: absolute;
		z-index: -1;
		inset: 0 0 auto auto;
		width: 100%;
		height: 27rem;
		mask-image: linear-gradient(#000 60%, transparent);
	}

	/* Dusk: the drawing has daylight colours, so dark mode shades it. Full width, or the sky shows a seam. */
	.top::after {
		position: absolute;
		z-index: -1;
		inset: 0 0 auto;
		height: 27rem;
		background: linear-gradient(light-dark(transparent, rgb(12 20 24 / 0.45)) 60%, transparent);
		pointer-events: none;
		content: "";
	}

	.intro {
		padding-block: var(--space-6) 13rem;
	}

	h1 {
		font-size: var(--text-3xl);
		line-height: 1.05;
	}

	.lead {
		max-width: 28rem;
		margin-top: var(--space-3);
	}

	@media (max-width: 43.99rem) {
		/* The text comes first on a phone, with the scene below it. */
		.scene {
			top: 9rem;
			height: 20rem;
			mask-image: linear-gradient(transparent, #000 25% 60%, transparent);
		}
	}

	@media (min-width: 44rem) {
		.scene {
			width: 72%;
		}

		.intro {
			display: flex;
			flex-direction: column;
			justify-content: center;
			min-height: 21rem;
			padding-block: var(--space-5) var(--space-6);
		}

		h1,
		.lead {
			max-width: 42%;
		}

		.lead {
			max-width: min(26rem, 36%);
			text-wrap: pretty;
		}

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

		.tall {
			grid-row: span 2;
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

	.origin {
		max-width: 34rem;
		font-size: var(--text-l);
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
