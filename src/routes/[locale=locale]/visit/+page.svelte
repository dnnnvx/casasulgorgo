<script lang="ts">
	import type { Attachment } from 'svelte/attachments'
	import type { IconName } from '#lib/assets/icons.ts'
	import PatternTop from '#lib/components/art/PatternTop.svelte'
	import PlaceMap from '#lib/components/site/PlaceMap.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Button from '#lib/components/ui/Button.svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import IconCells from '#lib/components/ui/IconCells.svelte'
	import PageHeader from '#lib/components/ui/PageHeader.svelte'
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte'
	import LiveWeather from '#lib/components/weather/LiveWeather.svelte'
	import { mapLinks } from '#lib/config/place.ts'
	import { getI18n } from '#lib/i18n/index.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	let v = $derived(i18n.m.visit)

	/*
	 * Side by side, the map stretches to the directions beside it, so each panel opened would
	 * resize the box and the map with it. This reserves the tallest panel's height instead,
	 * measured by opening each one within a single frame, so nothing flashes. Re-measured when
	 * the width changes (text rewraps) or the locale does (other text); without JS the box just
	 * follows the open panel as before.
	 */
	const wide = '(min-width: 52rem)'
	const tallestPanel =
		(_locale: string): Attachment<HTMLElement> =>
		(column) => {
			const panels = [...column.querySelectorAll('details')]
			const reserve = () => {
				column.style.minHeight = ''
				if (!matchMedia(wide).matches) {
					return
				}
				const open = panels.map((panel) => panel.open)
				let tallest = 0
				for (const panel of panels) {
					panel.open = true
					tallest = Math.max(tallest, column.offsetHeight)
					panel.open = false
				}
				panels.forEach((panel, i) => {
					panel.open = open[i] ?? false
				})
				column.style.minHeight = `${tallest}px`
			}
			// Only width changes: the min-height set here changes the height and would loop.
			let width = -1
			const observer = new ResizeObserver(([entry]) => {
				const next = Math.round(entry?.contentRect.width ?? 0)
				if (next !== width) {
					width = next
					reserve()
				}
			})
			observer.observe(column)
			document.fonts.ready.then(reserve)
			return () => observer.disconnect()
		}
	let info = $derived([
		{ icon: 'leaf', ...v.info.access },
		{ icon: 'table', ...v.info.picnic },
		{ icon: 'binoculars', ...v.info.hide },
		{ icon: 'basket', ...v.info.shop }
	] satisfies { icon: IconName; title: string; text: string }[])

	const respectIcons: IconName[] = [
		'route',
		'binoculars',
		'quiet',
		'paw',
		'ban',
		'flower',
		'fish',
		'trash'
	]
	const whenIcons: IconName[] = ['dawn', 'dusk', 'sun']

	let rules = $derived(
		v.respect.map((rule, i) => ({ icon: respectIcons[i] ?? ('leaf' as const), ...rule }))
	)
</script>

<Seo title={v.title} description={v.lead} />

<PatternTop>
	{#snippet header()}
		<PageHeader title={v.title} lead={v.lead} />
	{/snippet}
	<div class="wrap">
		<div class="sheet cells today">
			<LiveWeather weather={data.weather} />
			<section aria-labelledby="when">
				<h2 id="when" class="overline">{v.whenTitle}</h2>
				<ul>
					{#each v.when as item, i (item.title)}
						<li>
							<Icon name={whenIcons[i] ?? 'sun'} />
							<span><strong>{item.title}</strong> <span class="muted">{item.text}</span></span>
						</li>
					{/each}
				</ul>
			</section>
		</div>
	</div>
</PatternTop>

<section class="wrap section" aria-labelledby="reach">
	<SectionHeading id="reach" title={v.reachTitle} />
	<div class="sheet cells reach">
		<div class="map">
			<PlaceMap label={v.map.label} />
			<p class="cluster open-in">
				<span class="muted">{v.map.openIn}</span>
				<Button href={mapLinks.google} external variant="ghost" size="s">Google Maps</Button>
				<Button href={mapLinks.apple} external variant="ghost" size="s">Apple Maps</Button>
				<Button href={mapLinks.openStreetMap} external variant="ghost" size="s">
					OpenStreetMap
				</Button>
			</p>
		</div>
		<!-- Sharing a name makes the browser keep only one of them open. -->
		<div {@attach tallestPanel(i18n.locale)}>
			<details name="reach" open>
				<summary><Icon name="car" /> {v.reach.car.title}</summary>
				<div class="routes">
					{#each v.reach.car.routes as route (route.from)}
						<div>
							<h3>{route.from}</h3>
							<ol>
								{#each route.steps as step (step)}
									<li>{step}</li>
								{/each}
							</ol>
						</div>
					{/each}
				</div>
			</details>
			<details name="reach">
				<summary><Icon name="bike" /> {v.reach.bike.title}: {v.reach.bike.route}</summary>
				<dl>
					{#each v.reach.bike.facts as fact (fact.label)}
						<div>
							<dt>{fact.label}</dt>
							<dd>{fact.value}</dd>
						</div>
					{/each}
				</dl>
				<ol>
					{#each v.reach.bike.stops as stop (stop.place)}
						<li><strong>{stop.place}</strong> {stop.text}</li>
					{/each}
				</ol>
				<p class="muted">{v.reach.bike.funFact}</p>
			</details>
			<details name="reach">
				<summary><Icon name="walk" /> {v.reach.walk.title}</summary>
				<p class="muted">{v.reach.walk.text}</p>
			</details>
		</div>
	</div>
</section>

<section class="wrap section" aria-labelledby="respect">
	<SectionHeading id="respect" title={v.respectTitle} lead={v.respectLead} />
	<IconCells items={rules} columns={4} />
</section>

<section class="wrap section" aria-labelledby="info">
	<SectionHeading id="info" title={v.infoTitle} />
	<IconCells items={info} columns={4} />
	<div class="sheet bring">
		<h3>{v.bringTitle}</h3>
		<ul>
			{#each v.bring as item (item)}
				<li><Icon name="check" size={16} /> {item}</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.today section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
	}

	@media (min-width: 52rem) {
		.today {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.reach {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* The map takes whatever height the directions beside it need. */
	.map {
		display: flex;
		flex-direction: column;
	}

	.map :global(figure) {
		flex: 1;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.today ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.today li {
		display: flex;
		gap: var(--space-3);
	}

	.today li :global(svg) {
		margin-top: 2px;
		color: var(--primary-ink);
	}

	strong,
	h3 {
		font-weight: 500;
	}

	h3 {
		font-family: var(--font-body);
		font-size: var(--text-m);
		letter-spacing: normal;
	}

	.muted {
		color: var(--muted);
		font-size: var(--text-s);
	}

	.open-in {
		padding: var(--space-2) var(--space-4);
	}

	details {
		padding-inline: var(--space-4);
	}

	details + details {
		border-top: 1px solid var(--line);
	}

	details[open] {
		padding-bottom: var(--space-4);
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 3rem;
		font-weight: 500;
		cursor: pointer;
	}

	/* Safari shows its own triangle unless it is hidden here. */
	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		width: 0.5rem;
		height: 0.5rem;
		margin-left: auto;
		border: solid var(--muted);
		border-width: 0 2px 2px 0;
		transform: rotate(45deg);
		content: "";
	}

	details[open] summary::after {
		transform: rotate(-135deg);
	}

	summary:focus-visible {
		outline-offset: -2px;
	}

	.routes {
		display: grid;
		gap: var(--space-4);
	}

	ol {
		display: grid;
		gap: var(--space-1);
		margin: var(--space-2) 0;
		padding-left: var(--space-5);
		color: var(--muted);
		font-size: var(--text-s);
	}

	ol strong {
		color: var(--ink);
	}

	dl {
		display: grid;
		gap: var(--space-1);
		margin: 0;
		font-size: var(--text-s);
	}

	dl div {
		display: grid;
		grid-template-columns: 6rem 1fr;
	}

	dt {
		color: var(--muted);
	}

	dd {
		margin: 0;
	}

	.bring {
		--fill: var(--forest);
		--edge: var(--forest-edge);
		margin-top: var(--space-4);
		padding: var(--space-4);
		color: var(--on-forest);
	}

	.bring ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		margin-top: var(--space-2);
		font-size: var(--text-s);
	}

	.bring li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.bring li :global(svg) {
		color: var(--primary);
	}
</style>
