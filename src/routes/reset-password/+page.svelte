<script lang="ts">
	import { onDestroy } from 'svelte'
	import { goto } from '$app/navigation'
	import { resolve } from '$app/paths'
	import { page } from '$app/stores'
	import { ClientResponseError } from 'pocketbase'
	import { pb } from '@/lib/pb'
	import Grid from '@/components/ui/Grid.svelte'

	let password = $state('')
	let passwordConfirm = $state('')
	let loading = $state(false)
	let errorMsg = $state('')
	let successMsg = $state('')
	let isCompleted = $state(false)

	let redirectTimer: ReturnType<typeof setTimeout> | undefined

	let token = $derived($page.url.searchParams.get('token')?.trim() ?? '')

	onDestroy(() => {
		if (redirectTimer) {
			clearTimeout(redirectTimer)
		}
	})

	function getInputValue(e: Event): string {
		const target = e.target as { value?: string } | null
		return target?.value ?? ''
	}

	async function handleConfirmReset(e: SubmitEvent) {
		e.preventDefault()
		errorMsg = ''
		successMsg = ''

		if (!token) {
			errorMsg = 'Link de recuperação inválido ou em falta. Solicite um novo email de recuperação.'
			return
		}

		if (password.length < 8) {
			errorMsg = 'A palavra-passe deve ter pelo menos 8 caracteres.'
			return
		}

		if (password !== passwordConfirm) {
			errorMsg = 'As palavras-passe não coincidem.'
			return
		}

		loading = true

		try {
			await pb.collection('users').confirmPasswordReset(token, password, passwordConfirm)
			isCompleted = true
			successMsg = 'Palavra-passe atualizada com sucesso! A redirecionar para o login...'
			redirectTimer = setTimeout(() => {
				goto(resolve('/login'))
			}, 2500)
		} catch (err: unknown) {
			console.error(err)
			if (err instanceof ClientResponseError && err.status === 400) {
				errorMsg = 'O link de recuperação é inválido ou já expirou. Solicite um novo link.'
			} else if (err instanceof Error) {
				errorMsg = err.message || 'Ocorreu um erro ao atualizar a palavra-passe.'
			} else {
				errorMsg = 'Ocorreu um erro ao atualizar a palavra-passe.'
			}
		} finally {
			loading = false
		}
	}
</script>

<Grid class="container reset-container" align="center" justify="center">
	<wa-card class="reset-card">
		<div slot="header" class="reset-header">
			<h2 class="reset-logo">Listoxi</h2>
			<p class="reset-subtitle">Definir nova palavra-passe</p>
		</div>

		<Grid direction="column" gap="m">
			{#if !token && !isCompleted}
				<wa-callout variant="danger">
					<wa-icon name="circle" class="icon-danger"></wa-icon>
					Link de recuperação inválido ou em falta. Solicite um novo email de recuperação.
				</wa-callout>
			{/if}

			{#if errorMsg}
				<wa-callout variant="danger">
					<wa-icon name="circle" class="icon-danger"></wa-icon>
					{errorMsg}
				</wa-callout>
			{/if}

			{#if successMsg}
				<wa-callout variant="success">
					<wa-icon name="cloud-check" class="icon-success"></wa-icon>
					{successMsg}
				</wa-callout>
			{/if}

			{#if token && !isCompleted}
				<form onsubmit={handleConfirmReset}>
					<Grid direction="column" gap="m">
						<wa-input
							id="new-password"
							label="Nova palavra-passe"
							type="password"
							password-toggle
							placeholder="••••••••"
							value={password}
							oninput={(e: Event) => (password = getInputValue(e))}
							minlength={8}
							required
						></wa-input>

						<wa-input
							id="confirm-password"
							label="Confirmar palavra-passe"
							type="password"
							password-toggle
							placeholder="••••••••"
							value={passwordConfirm}
							oninput={(e: Event) => (passwordConfirm = getInputValue(e))}
							minlength={8}
							required
						></wa-input>

						<wa-button type="submit" variant="brand" class="btn-submit" loading={loading ? true : undefined}> Guardar palavra-passe </wa-button>
					</Grid>
				</form>
			{/if}

			<a href={resolve('/login')} class="btn-back"> Voltar para o Login </a>
		</Grid>
	</wa-card>
</Grid>

<style>
	:global(.reset-container) {
		min-height: 80vh;
	}
	.reset-card {
		width: 100%;
		max-width: 400px;
		--border-radius: var(--wa-border-radius-l);
	}
	.reset-card::part(body) {
		padding: var(--wa-space-m);
	}
	.reset-header {
		text-align: center;
		padding: var(--wa-space-s) 0;
	}
	.reset-logo {
		margin: 0;
		font-weight: 800;
		font-size: var(--wa-font-size-3xl);
		letter-spacing: -1px;
		color: var(--wa-color-brand-50);
	}
	.reset-subtitle {
		margin: var(--wa-space-3xs) 0 0 0;
		color: var(--wa-color-neutral-60);
		font-size: var(--wa-font-size-s);
	}
	.icon-danger {
		color: var(--wa-color-danger-50);
	}
	.icon-success {
		color: var(--wa-color-success-50);
	}
	.btn-submit {
		width: 100%;
		margin-top: var(--wa-space-xs);
	}
	.btn-back {
		display: block;
		width: 100%;
		background: none;
		border: none;
		color: var(--wa-color-neutral-60);
		font-size: var(--wa-font-size-s);
		font-weight: 500;
		cursor: pointer;
		text-align: center;
		text-decoration: none;
		margin-top: var(--wa-space-xs);
	}
	.btn-back:hover {
		color: var(--wa-color-neutral-80);
		text-decoration: underline;
	}
</style>
