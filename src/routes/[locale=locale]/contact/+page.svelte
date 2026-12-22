<script lang="ts">
	import PatternTop from '#lib/components/art/PatternTop.svelte'
	import PhotoTile from '#lib/components/nature/PhotoTile.svelte'
	import Seo from '#lib/components/site/Seo.svelte'
	import Button from '#lib/components/ui/Button.svelte'
	import Icon from '#lib/components/ui/Icon.svelte'
	import PageHeader from '#lib/components/ui/PageHeader.svelte'
	import Tile from '#lib/components/ui/Tile.svelte'
	import { limits, roles } from '#lib/forms/contact.ts'
	import { getI18n } from '#lib/i18n/index.ts'
	import { inSeason, speciesOfDay } from '#lib/nature/catalog.ts'
	import { enhance } from '$app/forms'
	import type { PageProps } from './$types'

	let { data, form }: PageProps = $props()
	const i18n = getI18n()

	let c = $derived(i18n.m.contact)
	let values = $derived(form && 'values' in form ? form.values : undefined)
	let errors = $derived(form && 'errors' in form ? form.errors : undefined)
	let problem = $derived(form && 'problem' in form ? form.problem : undefined)
	let sending = $state(false)
</script>

<Seo title={c.title} description={c.lead} />

<PatternTop species={inSeason(data.today)}>
	{#snippet header()}
		<PageHeader title={c.title} lead={c.lead} />
	{/snippet}
	<div class="wrap">
		<div class="sheet cells main">
			{#if form && 'sent' in form}
				<div class="panel done">
					<h2 class="sent"><Icon name="check" /> {c.sent.title}</h2>
					<p>{c.sent.text}</p>
					<p class="cluster actions">
						<Button href={i18n.path('/nature')} variant="dark" iconAfter="arrowRight">
							{i18n.m.home.explore}
						</Button>
						<Button href={i18n.path('/contact')} variant="outline">{c.sent.again}</Button>
					</p>
				</div>
			{:else}
				<div class="panel">
					<form
						method="POST"
						novalidate
						use:enhance={() => {
							sending = true
							return async ({ update }) => {
								await update()
								sending = false
							}
						}}
					>
						<fieldset>
							<legend>{c.role}</legend>
							<div class="roles">
								{#each roles as role (role)}
									<label class="role">
										<input
											type="radio"
											name="role"
											value={role}
											checked={(values?.role ?? 'other') === role}
										>
										<span>{c.roles[role]}</span>
									</label>
								{/each}
							</div>
						</fieldset>

						<div class="pair">
							<label class="field">
								<span class="label">{c.name}</span>
								<input
									class="control"
									name="name"
									autocomplete="name"
									required
									maxlength={limits.name}
									value={values?.name ?? ''}
									aria-invalid={errors?.name || undefined}
								>
								{#if errors?.name}
									<span class="error">{c.errors.name}</span>
								{/if}
							</label>
							<label class="field">
								<span class="label">{c.email}</span>
								<input
									class="control"
									name="email"
									type="email"
									autocomplete="email"
									required
									maxlength={limits.email}
									value={values?.email ?? ''}
									aria-invalid={errors?.email || undefined}
								>
								{#if errors?.email}
									<span class="error">{c.errors.email}</span>
								{/if}
							</label>
						</div>

						<label class="field">
							<span class="label">{c.message}</span>
							<textarea
								class="control"
								name="message"
								rows="7"
								required
								minlength={limits.message.min}
								maxlength={limits.message.max}
								placeholder={c.messageHint}
								aria-invalid={errors?.message || undefined}
							>{values?.message ?? ''}</textarea>
							{#if errors?.message}
								<span class="error">{c.errors.message}</span>
							{/if}
						</label>

						<!-- Hidden from people, tempting for bots. -->
						<label class="visually-hidden" aria-hidden="true">
							Website <input name="website" tabindex="-1" autocomplete="off">
						</label>

						{#if problem === 'throttled' || problem === 'failed'}
							<p class="error" role="alert">{c.errors[problem]}</p>
						{/if}

						<div class="submit">
							<Button type="submit" icon="mail">{sending ? c.sending : c.send}</Button>
							<p class="privacy">{c.privacy}</p>
						</div>
					</form>
				</div>
			{/if}
			<div class="cells side">
				<Tile href={i18n.path('/about')} tone="forest">
					<h2>{i18n.m.about.joinTitle}</h2>
					<p>{i18n.m.about.joinLead}</p>
				</Tile>
				<PhotoTile species={speciesOfDay(data.today)} label={i18n.m.home.ofTheDay} />
			</div>
		</div>
	</div>
</PatternTop>

<style>
	.panel {
		padding: var(--space-5);
	}

	.done {
		background: var(--primary);
		color: var(--on-primary);
	}

	.side {
		grid-template-rows: auto minmax(16rem, 1fr);
		background: var(--line);
	}

	@media (min-width: 60rem) {
		.main {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
	}

	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	textarea {
		resize: vertical;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend,
	.label {
		margin-bottom: var(--space-2);
		font-size: var(--text-s);
		font-weight: 600;
	}

	.roles {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	/* The radio sits invisibly over its pill, so it never sticks out of the page. */
	.role {
		position: relative;
	}

	.role input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 0;
		opacity: 0;
		cursor: pointer;
	}

	.role span {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		padding-inline: var(--space-4);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-s);
		font-size: var(--text-s);
		cursor: pointer;
	}

	.role input:checked + span {
		border-color: var(--primary);
		background: var(--primary);
		color: var(--on-primary);
	}

	.role input:focus-visible + span {
		outline: 2px solid var(--primary);
		outline-offset: 2px;
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-5);
	}

	@media (max-width: 40rem) {
		.pair {
			grid-template-columns: 1fr;
		}
	}

	.field {
		display: flex;
		flex-direction: column;
	}

	.error {
		margin-top: var(--space-1);
		color: var(--accent);
		font-size: var(--text-s);
	}

	.submit {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-5);
	}

	.privacy {
		display: flex;
		flex: 1 1 16rem;
		align-items: flex-start;
		gap: var(--space-2);
		color: var(--muted);
		font-size: var(--text-s);
	}

	h2 {
		font-size: var(--text-xl);
	}

	.sent {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.actions {
		margin-top: var(--space-3);
	}
</style>
