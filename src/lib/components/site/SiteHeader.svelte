<script lang="ts">
	import { onMount } from 'svelte'
	import type { IconName } from '#lib/assets/icons.ts'
	import Icon from '#lib/components/ui/Icon.svelte'
	import { getI18n } from '#lib/i18n/index.ts'
	import { afterNavigate } from '$app/navigation'
	import { page } from '$app/state'
	import LanguageSwitch from './LanguageSwitch.svelte'
	import Logo from './Logo.svelte'
	import ThemeSwitch from './ThemeSwitch.svelte'

	type NavLink = { path: string; label: string; icon: IconName }

	const i18n = getI18n()
	let more = $state<HTMLElement>()

	let primary = $derived<NavLink[]>([
		{ path: '/', label: i18n.m.common.today, icon: 'home' },
		{ path: '/nature', label: i18n.m.nav.nature, icon: 'leaf' },
		{ path: '/seasons', label: i18n.m.nav.seasons, icon: 'calendar' }
	])
	let secondary = $derived<NavLink[]>([
		{ path: '/visit', label: i18n.m.nav.visit, icon: 'pin' },
		{ path: '/about', label: i18n.m.nav.about, icon: 'users' },
		{ path: '/contact', label: i18n.m.nav.contact, icon: 'mail' }
	])

	// Every path starts with the home path, so home only matches exactly.
	const isCurrent = ({ path }: NavLink) =>
		path === '/' ? page.url.pathname === i18n.path() : page.url.pathname.startsWith(i18n.path(path))

	const closeMore = () => more?.hidePopover()

	afterNavigate(closeMore)

	// Rotating a phone can cross the breakpoint: an open popover would stay in the top layer,
	// floating over the desktop bar.
	onMount(() => {
		const wide = globalThis.matchMedia('(min-width: 56rem)')
		wide.addEventListener('change', closeMore)
		return () => wide.removeEventListener('change', closeMore)
	})
</script>

{#snippet item(
	link: NavLink
)}
	<a class="item" href={i18n.path(link.path)} aria-current={isCurrent(link) ? 'page' : undefined}>
		<Icon name={link.icon} />
		{link.label}
	</a>
{/snippet}

<a class="skip" href="#main">{i18n.m.nav.skip}</a>

<header>
	<div class="wrap bar">
		<a class="brand" href={i18n.path()}>
			<Logo />
			<span>{i18n.m.site.name}</span>
		</a>

		<nav class="tabs" aria-label={i18n.m.nav.label}>
			{#each primary as link (link.path)}
				{@render item(link)}
			{/each}
			<button
				class="item toggle"
				class:active={secondary.some(isCurrent)}
				type="button"
				popovertarget="more"
			>
				<Icon name="more" />
				{i18n.m.nav.more}
			</button>
		</nav>

		<!-- A popover on phones; on wide screens CSS shows it as part of the bar. -->
		<div id="more" class="more" popover bind:this={more}>
			<nav aria-label={i18n.m.nav.more}>
				{#each secondary as link (link.path)}
					{@render item(link)}
				{/each}
			</nav>
			<div class="switches">
				<ThemeSwitch />
				<LanguageSwitch />
			</div>
		</div>
	</div>
</header>

<style>
	.skip {
		position: absolute;
		top: -3rem;
		left: 1rem;
		z-index: 10;
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius-pill);
		background: var(--on-primary);
		color: var(--primary);
	}

	.skip:focus {
		top: 0.5rem;
	}

	header {
		position: sticky;
		top: 0;
		z-index: 5;
		border-bottom: 1px solid var(--line);
		background: var(--bg);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--header-height);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--ink);
		font-family: var(--font-display);
		font-size: var(--text-l);
		font-weight: 600;
		margin-right: auto;
		text-decoration: none;
	}

	.item {
		display: flex;
		align-items: center;
		border: 0;
		border-radius: var(--radius-s);
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
	}

	.item:hover {
		color: var(--ink);
	}

	.item[aria-current],
	.item.active {
		color: var(--primary-ink);
	}

	.switches {
		display: flex;
		gap: var(--space-2);
	}

	@media (min-width: 56rem) {
		.tabs,
		.more,
		.more nav {
			display: flex;
			gap: var(--space-1);
		}

		/* Undo the browser's popover box: here it is just the end of the bar. */
		.more {
			position: static;
			align-items: center;
			margin: 0;
			padding: 0;
			overflow: visible;
			border: 0;
			background: none;
			color: inherit;
		}

		.toggle,
		.item :global(svg) {
			display: none;
		}

		.item {
			padding: var(--space-2) var(--space-3);
			font-size: var(--text-s);
		}

		.item[aria-current] {
			background: var(--primary-soft);
		}

		.switches {
			margin-left: var(--space-2);
		}
	}

	@media (width < 56rem) {
		/*
		 * Fixed to the screen although it lives in the header. That only works while no ancestor has
		 * a filter, backdrop-filter or transform: each would become the containing block and pull the
		 * tabs up into the header.
		 */
		.tabs {
			position: fixed;
			inset: auto 0 0;
			display: grid;
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
			height: var(--tabbar-space);
			padding: 0 var(--gutter) env(safe-area-inset-bottom);
			border-top: 1px solid var(--line);
			background: var(--bg);
		}

		.tabs .item {
			flex-direction: column;
			justify-content: center;
			gap: 2px;
			font-size: var(--text-xs);
		}

		/* Inward: the screen edge would cut off an outer ring. */
		.tabs .item:focus-visible {
			outline-offset: -2px;
		}

		.more {
			inset: auto var(--gutter) calc(var(--tabbar-space) + var(--space-2));
			width: auto;
			margin: 0;
			padding: var(--space-2);
			border: var(--border-width) solid var(--border);
			border-radius: var(--radius-m);
			background: var(--panel);
			color: var(--ink);
		}

		.more .item {
			gap: var(--space-3);
			min-height: 2.75rem;
			padding-inline: var(--space-3);
			color: var(--ink);
		}

		.more .item[aria-current] {
			background: var(--primary-soft);
			color: var(--primary-ink);
		}

		.more .switches {
			/* Finger-sized options. */
			--switch-size: 2.75rem;
			justify-content: space-between;
			margin-top: var(--space-2);
			padding-top: var(--space-3);
			border-top: 1px solid var(--line);
		}

		/* Slides up from the button that opened it. */
		@media (prefers-reduced-motion: no-preference) {
			.more {
				transition:
					opacity 0.15s,
					transform 0.15s;
			}

			@starting-style {
				.more:popover-open {
					opacity: 0;
					transform: translateY(var(--space-3));
				}
			}
		}
	}
</style>
