<script lang="ts">
	import { getI18n } from '#lib/i18n/index.ts'
	import { localeNames, locales, switchLocale } from '#lib/i18n/locales.ts'
	import { page } from '$app/state'

	const i18n = getI18n()

	// A cookie, not localStorage: the server reads it to pick the language for the bare domain.
	const remember = (locale: string) => {
		// biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is async, and the page is already navigating away
		document.cookie = `locale=${locale}; path=/; max-age=31536000; samesite=lax`
	}
</script>

<nav aria-label={i18n.m.nav.language}>
	{#each locales as locale (locale)}
		<a
			href={switchLocale(page.url.pathname, locale) + page.url.search}
			hreflang={locale}
			lang={locale}
			title={localeNames[locale]}
			aria-current={locale === i18n.locale ? 'true' : undefined}
			data-sveltekit-reset="false"
			onclick={() => remember(locale)}
		>
			{locale.toUpperCase()}
		</a>
	{/each}
</nav>

<style>
	nav {
		display: inline-flex;
		padding: 3px;
		border-radius: var(--radius-pill);
		background: var(--chip);
	}

	a {
		display: grid;
		place-items: center;
		width: var(--switch-size);
		height: var(--switch-size);
		border-radius: 50%;
		color: var(--muted);
		font-size: var(--text-xs);
		font-weight: 700;
		text-decoration: none;
	}

	a:hover {
		color: var(--ink);
	}

	[aria-current] {
		background: var(--surface);
		color: var(--ink);
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
	}
</style>
