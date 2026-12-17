<script lang="ts">
	import { TableBodyCell, TableBodyRow, Avatar } from 'flowbite-svelte';
	import { CloseOutline } from 'flowbite-svelte-icons';
	import type { EditLogProps } from './types';
	import dayjs from '$lib/util/dayjs';
	let { operation, editedBy, editedOn, type, editorPfp, displayName, children }: EditLogProps =
		$props();
	let open: boolean = $state(false);
</script>

<TableBodyRow
	onclick={() => {
		open = !open;
	}}
>
	<TableBodyCell tdClass="px-6 py-4 font-medium max-w-sm">
		{((str) => str.charAt(0).toUpperCase() + str.slice(1))(operation)}
	</TableBodyCell>
	<TableBodyCell tdClass="px-6 py-4 font-medium max-w-sm">
		<!--This is incredibly jank, but basically google was ratelimiting pfp calls 
	so it uses lazy loading which is not supported by flowbite svelte rn. Best solution
	is to cache in the endpoint but i dont think we need to refactor.
	-->
		{#if editorPfp}
			<img
				src={editorPfp}
				alt={editedBy}
				referrerpolicy="no-referrer"
				loading="lazy"
				class="float-left mx-2 h-6 w-6 rounded-full bg-gray-100 object-cover dark:bg-gray-600"
			/>
		{:else}
			<Avatar class="float-left mx-2" size="xs" />
		{/if}{editedBy}
	</TableBodyCell>
	<TableBodyCell tdClass="px-6 py-4 font-medium max-w-sm">
		{dayjs(editedOn).format('L LT')}
	</TableBodyCell>
	<TableBodyCell tdClass="px-6 py-4 font-medium max-w-sm">
		{type}
	</TableBodyCell>
</TableBodyRow>
<!-- TODO: move outside of table body b/c it messes up zebra striping -->
{#if open}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
		<div
			class="relative min-w-64 rounded-lg bg-gray-50 stroke-white p-6 shadow-xl dark:bg-gray-800"
		>
			<CloseOutline
				class="absolute right-0 top-0 m-2 h-6 w-6 shrink-0 text-white"
				onclick={() => {
					open = false;
				}}
			/>
			<h3 class="mb-4 text-center text-lg font-semibold text-gray-900 dark:text-white">
				Updated {displayName ?? 'Data'}
			</h3>
			<p class="mt-4">
				{@render children()}
			</p>
		</div>
	</div>
{/if}
