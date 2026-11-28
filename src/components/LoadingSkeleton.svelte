<script lang="ts">
	import Grid from '@/components/ui/Grid.svelte'
	import SyncBadge from '@/components/SyncBadge.svelte'

	let {
		variant = 'lists',
		count = 3,
		message,
		showSyncBar = false
	}: {
		variant?: 'lists' | 'products'
		count?: number
		message?: string
		showSyncBar?: boolean
	} = $props()

	const resolvedMessage = $derived(message ?? (variant === 'lists' ? 'A carregar listas...' : 'A carregar produtos...'))
	const placeholders = $derived(Array.from({ length: count }, (_, idx) => idx))
</script>

<div class="loading-skeleton" aria-busy="true" aria-live="polite">
	<Grid direction="column" gap={variant === 'lists' ? 'm' : 'xs'}>
		{#if showSyncBar}
			<Grid justify="space-between" align="center">
				<SyncBadge />
				<div class="loading-indicator">
					<wa-spinner></wa-spinner>
					<span>{resolvedMessage}</span>
				</div>
			</Grid>
		{:else}
			<div class="loading-indicator loading-indicator--standalone">
				<wa-spinner></wa-spinner>
				<span>{resolvedMessage}</span>
			</div>
		{/if}

		{#each placeholders as idx (idx)}
			{#if variant === 'lists'}
				<wa-card class="skeleton-card skeleton-card--list">
					<div class="skeleton-list__title">
						<wa-skeleton effect="sheen" class="skeleton-emoji"></wa-skeleton>
						<wa-skeleton effect="sheen" class="skeleton-name"></wa-skeleton>
					</div>
					<div class="skeleton-list__count">
						<wa-skeleton effect="sheen" class="skeleton-number"></wa-skeleton>
						<wa-skeleton effect="sheen" class="skeleton-label"></wa-skeleton>
					</div>
				</wa-card>
			{:else}
				<wa-card class="skeleton-card skeleton-card--product">
					<wa-skeleton effect="sheen" class="skeleton-check"></wa-skeleton>
					<div class="skeleton-product__body">
						<wa-skeleton effect="sheen" class="skeleton-product__name"></wa-skeleton>
						<wa-skeleton effect="sheen" class="skeleton-product__details"></wa-skeleton>
					</div>
					<wa-skeleton effect="sheen" class="skeleton-action"></wa-skeleton>
				</wa-card>
			{/if}
		{/each}
	</Grid>
</div>

<style>
	.loading-skeleton {
		width: 100%;
	}

	.loading-indicator {
		display: inline-flex;
		align-items: center;
		gap: var(--wa-space-xs);
		color: var(--wa-color-neutral-60);
		font-size: var(--wa-font-size-s);
	}

	.loading-indicator--standalone {
		justify-content: center;
		padding: var(--wa-space-xs) 0;
	}

	.skeleton-card {
		width: 100%;
	}

	.skeleton-card--list::part(body) {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.skeleton-list__title {
		display: flex;
		align-items: center;
		gap: var(--wa-space-s);
		flex: 1;
	}

	.skeleton-emoji {
		width: 28px;
		height: 28px;
		flex-shrink: 0;
	}

	.skeleton-name {
		width: 55%;
		max-width: 180px;
		height: 22px;
	}

	.skeleton-list__count {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--wa-space-2xs);
	}

	.skeleton-number {
		width: 32px;
		height: 32px;
	}

	.skeleton-label {
		width: 56px;
		height: 14px;
	}

	.skeleton-card--product::part(body) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 var(--wa-space-m);
		min-height: 5rem;
		gap: var(--wa-space-m);
	}

	.skeleton-check {
		width: var(--wa-space-xl);
		height: var(--wa-space-xl);
		flex-shrink: 0;
	}

	.skeleton-product__body {
		display: flex;
		flex-direction: column;
		gap: var(--wa-space-2xs);
		flex: 1;
	}

	.skeleton-product__name {
		width: 60%;
		max-width: 200px;
		height: 18px;
	}

	.skeleton-product__details {
		width: 35%;
		max-width: 120px;
		height: 13px;
	}

	.skeleton-action {
		width: 24px;
		height: 24px;
		flex-shrink: 0;
	}
</style>
