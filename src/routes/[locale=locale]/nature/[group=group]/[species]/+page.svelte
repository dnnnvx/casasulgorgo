<script lang="ts">
	import type { IconName } from '#lib/assets/icons.ts'
	import PatternTop from '#lib/components/art/PatternTop.svelte'
	import SpriteIcon from '#lib/components/art/SpriteIcon.svelte'
	import PhaseLegend from '#lib/components/nature/PhaseLegend.svelte'
	import SpeciesGrid from '#lib/components/nature/SpeciesGrid.svelte'
	import StatusBadge from '#lib/components/nature/StatusBadge.svelte'
	import YearGrid from '#lib/components/nature/YearGrid.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Backdrop from '#lib/components/ui/Backdrop.svelte'
	import Badge from '#lib/components/ui/Badge.svelte'
	import Breadcrumbs from '#lib/components/ui/Breadcrumbs.svelte'
	import Card from '#lib/components/ui/Card.svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { isSeasonal } from '#lib/nature/calendar.ts'
	import { groupPath, yearRow } from '#lib/nature/labels.ts'
	import type { Rarity } from '#lib/nature/types.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	let s = $derived(data.species)
	let name = $derived(i18n.t(s.name))
	let photo = $derived(s.photos?.[0])
	let ratio = $derived(photo?.width && photo.height ? photo.width / photo.height : 1.5)
	const rarityColors: Record<Rarity, string> = {
		common: '#6a9a2a',
		uncommon: '#e8a530',
		rare: '#c0302a'
	}
	type Fact = { icon: IconName; label: string; value: string }
	let traits: Fact[] = $derived(
		s.kind === 'animal'
			? [
					{ icon: 'paw', label: i18n.m.species.size, value: i18n.t(s.size) },
					{ icon: 'leaf', label: i18n.m.species.diet, value: i18n.t(s.diet) },
					{
						icon: 'clock',
						label: i18n.m.species.activeAt,
						value: s.activeAt.map((time) => i18n.m.times[time]).join(', ')
					}
				]
			: [
					{ icon: 'leaf', label: i18n.m.species.form, value: i18n.m.forms[s.form] },
					{ icon: 'flower', label: i18n.m.species.height, value: i18n.t(s.height) }
				]
	)
	let facts: Fact[] = $derived(
		s.status
			? [
					...traits,
					{
						icon: 'info',
						label: i18n.m.species.status,
						value: `${i18n.m.status[s.status]} (${i18n.m.species.statusSource})`
					}
				]
			: traits
	)
</script>

<Seo title="{name} ({s.scientificName})" description={i18n.t(s.summary)} />

<PatternTop species={data.group}>
	{#snippet header()}
		<div class="wrap intro">
			<Breadcrumbs
				label={i18n.m.nav.breadcrumb}
				items={[
					{ label: i18n.m.nav.nature, href: i18n.path('/nature') },
					{ label: i18n.m.groups[s.group].name, href: i18n.path(groupPath(s.group)) },
					{ label: name }
				]}
			/>
			<h1>{name}</h1>
			<p class="latin">{s.scientificName}</p>
			<p class="summary">{i18n.t(s.summary)}</p>
			<div class="cluster">
				<Badge>
					{isSeasonal(s) ? i18n.m.species.seasonal : i18n.m.species.resident}
				</Badge>
				{#if s.rarity}
					<Badge dot={rarityColors[s.rarity]}>{i18n.m.rarity[s.rarity]}</Badge>
				{/if}
				{#if s.status}
					<StatusBadge status={s.status} />
				{/if}
			</div>
		</div>
	{/snippet}

	<div class="wrap">
		<div class="sheet cells main" class:tall={ratio < 1} style:--ratio={ratio}>
			{#if photo}
				<figure>
					<img
						src={photo.src}
						alt={i18n.t(photo.alt)}
						width={photo.width}
						height={photo.height}
						fetchpriority="high"
					>
					<figcaption>
						{#if photo.caption}
							{i18n.t(photo.caption)}
							·
						{/if}
						{i18n.m.species.photo}:
						{#if photo.sourceUrl}
							<a href={photo.sourceUrl} target="_blank" rel="noopener"
								>{photo.author}, {photo.license}</a
							>
						{:else}
							{photo.author}, {photo.license}
						{/if}
					</figcaption>
				</figure>
			{:else}
				<div class="portrait">
					<Backdrop theme={s.group}>
						<span class="sprite"><SpriteIcon art={s.sprite} label={name} /></span>
					</Backdrop>
				</div>
			{/if}
			<div class="about">
				<div class="description">
					<p>{i18n.t(s.description)}</p>
					<h2>{i18n.m.species.habitat}</h2>
					<p>{i18n.t(s.habitat)}</p>
				</div>
				<dl class="cells">
					{#each facts as fact (fact.label)}
						<div>
							<dt class="overline"><Icon name={fact.icon} size={16} /> {fact.label}</dt>
							<dd>{fact.value}</dd>
						</div>
					{/each}
				</dl>
			</div>
		</div>
	</div>
</PatternTop>

<div class="wrap">
	<div class="sheet cells notes">
		<Tile tone="forest">
			<h2><Icon name="binoculars" size={20} /> {i18n.m.species.spotting}</h2>
			<p>{i18n.t(s.spotting)}</p>
		</Tile>
		{#if s.curiosity}
			<Tile>
				<h2>{i18n.m.species.curiosity}</h2>
				<p>{i18n.t(s.curiosity)}</p>
			</Tile>
		{/if}
		{#if s.links?.length}
			<Tile>
				<h2>{i18n.m.species.links}</h2>
				{#each s.links as link (link.label)}
					<a href={i18n.t(link.url)} target="_blank" rel="noopener" hreflang={i18n.locale}>
						{link.label}
						<Icon name="arrowRight" size={16} />
					</a>
				{/each}
			</Tile>
		{/if}
	</div>

	<section class="section" aria-labelledby="year">
		<SectionHeading id="year" title={i18n.m.species.year} />
		<Card>
			<YearGrid
				rows={[yearRow(s, name, '')]}
				caption={i18n.m.species.year}
				current={data.today.month}
				bare
			/>
			<PhaseLegend kinds={[s.kind]} />
		</Card>
	</section>

	{#if data.related.length}
		<section class="section" aria-labelledby="related">
			<SectionHeading
				id="related"
				title={i18n.m.species.related}
				action={{ href: i18n.path(groupPath(s.group)), label: i18n.m.groups[s.group].name }}
			/>
			<SpeciesGrid species={data.related} current={data.today.month} />
		</section>
	{/if}
</div>

<style>
	.intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
		padding-block: var(--space-fluid-m) var(--space-5);
	}

	h1 {
		margin-top: var(--space-2);
		font-size: var(--text-3xl);
		line-height: 1.1;
	}

	.latin {
		font-style: italic;
	}

	.summary {
		max-width: 38rem;
		margin-block: var(--space-1) var(--space-2);
		font-size: var(--text-l);
		text-wrap: pretty;
	}

	/* The photo's column is as wide as the photo gets at full height, so a tall one leaves no gaps. */
	@media (min-width: 44rem) {
		.tall {
			grid-template-columns: min(55%, calc(28rem * var(--ratio))) minmax(0, 1fr);
		}
	}

	@media (min-width: 56rem) {
		.main {
			grid-template-columns: min(55%, calc(28rem * var(--ratio))) minmax(0, 1fr);
		}
	}

	figure {
		display: flex;
		flex-direction: column;
		margin: 0;
	}

	/* Never cropped: portrait photos would lose the head. */
	img {
		display: block;
		flex: 1;
		width: 100%;
		height: auto;
		min-height: 0;
		max-height: 28rem;
		background: var(--surface-2);
		object-fit: contain;
	}

	figcaption {
		margin-top: auto;
		padding: var(--space-2) var(--space-4);
		color: var(--muted);
		font-size: var(--text-xs);
		overflow-wrap: anywhere;
	}

	.portrait :global(.backdrop) {
		height: 100%;
		min-height: 16rem;
	}

	.sprite {
		display: grid;
		place-items: center;
		height: 100%;
		min-height: 16rem;
	}

	.sprite :global(svg) {
		max-width: 10rem;
	}

	.about {
		display: flex;
		flex-direction: column;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-xl);
	}

	.description {
		display: flex;
		flex: 1 0 auto;
		flex-direction: column;
		gap: var(--space-2);
		max-width: 44rem;
		padding: var(--space-5);
	}

	.description h2 {
		margin-top: var(--space-3);
	}

	/* Grows with the photo beside it but never shrinks: .cells would clip the last fact. */
	dl {
		flex: 1 0 auto;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
		border-top: 1px solid var(--line);
		background: var(--line);
	}

	dl > div {
		padding: var(--space-4) var(--space-5);
	}

	/* An odd last fact takes the whole row. */
	dl > :last-child:nth-child(odd) {
		grid-column: 1 / -1;
	}

	dt {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	dd {
		margin: var(--space-1) 0 0;
		font-weight: 500;
	}

	/* One to three notes: flex, so whatever the number they fill their row. */
	.notes {
		display: flex;
		flex-wrap: wrap;
		margin-block: var(--space-5) var(--space-3);
	}

	.notes > :global(*) {
		flex: 1 1 16rem;
		height: auto;
	}

	.notes a {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
	}
</style>
