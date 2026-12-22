<script lang="ts">
	import type { IconName } from '#lib/assets/icons.ts'
	import PatternTop from '#lib/components/art/PatternTop.svelte'
	import Scene from '#lib/components/art/Scene.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Button from '#lib/components/ui/Button.svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import IconCells from '#lib/components/ui/IconCells.svelte'
	import PageHeader from '#lib/components/ui/PageHeader.svelte'
	import SectionHeading from '#lib/components/ui/SectionHeading.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { inSeason } from '#lib/nature/catalog.ts'
	import type { PageProps } from './$types'

	let { data }: PageProps = $props()
	const i18n = getI18n()

	let a = $derived(i18n.m.about)

	const goalIcons: IconName[] = ['shield', 'trash', 'seedling', 'school', 'community', 'handshake']
	const projectIcons: IconName[] = ['recycle', 'trees', 'paw', 'binoculars', 'route', 'users']
	const joinIcons: IconName[] = ['community', 'school', 'handshake', 'users']

	const withIcons = (items: readonly { title: string; text: string }[], icons: IconName[]) =>
		items.map((item, i) => ({ icon: icons[i] ?? ('leaf' as const), ...item }))
</script>

<Seo title={a.title} description={a.lead} />

<PatternTop species={inSeason(data.today)}>
	{#snippet header()}
		<PageHeader title={a.title} lead={a.lead} />
	{/snippet}
	<div class="wrap">
		<div class="sheet cells who">
			<section class="story" aria-labelledby="who">
				<h2 id="who">{a.whoTitle}</h2>
				{#each a.who as paragraph (paragraph)}
					<p>{paragraph}</p>
				{/each}
			</section>
			<div class="scene"><Scene label={i18n.m.home.scene} /></div>
			<div class="hosted">
				<Tile tone="forest">
					<h2><Icon name="server" /> {a.hostedTitle}</h2>
					<p>{a.hosted}</p>
				</Tile>
			</div>
		</div>
	</div>
</PatternTop>

<section class="wrap section" aria-labelledby="goals">
	<SectionHeading id="goals" title={a.goalsTitle} lead={a.goalsLead} />
	<IconCells items={withIcons(a.goals, goalIcons)} columns={3} />
</section>

<section class="wrap section" aria-labelledby="projects">
	<SectionHeading id="projects" title={a.projectsTitle} lead={a.projectsLead} />
	<IconCells items={withIcons(a.projects, projectIcons)} columns={3} />
</section>

<section class="wrap section" aria-labelledby="join">
	<SectionHeading id="join" title={a.joinTitle} lead={a.joinLead} />
	<IconCells items={withIcons(a.join, joinIcons)} columns={4} />
	<p class="contact">
		<Button href={i18n.path('/contact')} icon="mail">{a.contact}</Button>
	</p>
</section>

<style>
	.story {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-5);
		font-size: var(--text-l);
	}

	/* Same proportions as the drawing's frame. */
	.scene {
		aspect-ratio: 208 / 138;
	}

	@media (min-width: 52rem) {
		.who {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}

		.hosted {
			grid-column: 1 / -1;
		}
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-xl);
	}

	.contact {
		margin-top: var(--space-4);
	}
</style>
