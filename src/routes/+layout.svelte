<script lang="ts">
	// Served by us, not Google Fonts: visitors' IP addresses stay here.
	import '@fontsource-variable/fraunces/opsz.css'
	import '@fontsource-variable/inter/wght.css'
	import '#lib/styles/global.css'
	import fraunces from '@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2?url'
	import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
	import favicon from '#lib/assets/favicon.svg'
	import type { LayoutProps } from './$types'

	let { children }: LayoutProps = $props()
</script>

<svelte:head>
	<link rel="icon" href={favicon}>
	<!-- Fetched early, so text doesn't flash in a fallback font first. Fonts always need crossorigin. -->
	{#each [fraunces, inter] as font (font)}
		<link rel="preload" href={font} as="font" type="font/woff2" crossorigin="anonymous">
	{/each}
</svelte:head>

{@render children()}
