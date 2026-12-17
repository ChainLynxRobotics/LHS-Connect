<script lang="ts">
	import {
		Table,
		TableBody,
		TableHead,
		TableHeadCell,
		Tabs,
		TabItem,
		Button,
		Dropdown,
		DropdownItem,
	} from 'flowbite-svelte';
	import { QuoteOutline, ChevronDownOutline } from 'flowbite-svelte-icons';
	import BellScheduleTable from '$components/info/BellScheduleTable.svelte';
	import Edit from './Edit.svelte';
	import LinkCardContent from '$components/info/LinkCardContent.svelte';
	import BoardNoteContent from '$components/info/BoardNoteContent.svelte';
	import type { PageData } from './$types';
	import type { EditLogProps, GenericEditLogProps } from './types';
	import type { IEditLog, IEditLogBase } from '$api/changelog/types';
	import type { IBulletinBoardNote } from '$api/page_data/bulletinBoard/types';
	import type { IAnnouncement } from '$api/page_data/announcement/types';
	import type { IClub } from '$api/page_data/clubs/types';
	import type { ILinkCard } from '$api/page_data/usefulLinks/types';
	import type {
		IBellSchedule,
		IBellScheduleDefaults,
		IBellScheduleOverride,
	} from '$api/page_data/bellSchedule/types';
	import type { IShortLinkEditData } from '$api/changelog/shortLinkModel';
	import { number } from 'yup';
	import type { GetAllResults } from '$lib/util/adminApiClient';
	import dayjs from '$lib/util/dayjs';
	import { Datepicker, P } from 'flowbite-svelte';
	let selectedDate = $state<Date | null>(null);

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	function processSingleEditLog<T>(
		editLogs: GetAllResults<IEditLog<T>>,
		genericEditLogs: { editLog: IEditLogBase; id: number }[],
		idCounter: { currentId: number }
	): { editLog: IEditLog<T>; id: number }[] {
		let indexedEditLogs: { editLog: IEditLog<T>; id: number }[] = [];
		for (let log of editLogs.results) {
			const id = idCounter.currentId;
			idCounter.currentId++;
			genericEditLogs.push({ editLog: log, id });
			indexedEditLogs.push({ editLog: log, id });
		}
		return indexedEditLogs;
	}

	// Stored inside an object to get pass by reference
	let idCounter: { currentId: number } = { currentId: 0 };
	let genericEditLogs: { editLog: IEditLogBase; id: number }[] = [];

	let announcementBoardEditLogs = processSingleEditLog(
		data.announcement,
		genericEditLogs,
		idCounter
	);
	let bulletinBoardEditLogs = processSingleEditLog(data.bulletin, genericEditLogs, idCounter);
	let clubEditLogs = processSingleEditLog(data.clubs, genericEditLogs, idCounter);
	let contactEditLogs = processSingleEditLog(data.contacts, genericEditLogs, idCounter);
	let linkEditLogs = processSingleEditLog(data.links, genericEditLogs, idCounter);
	let scheduleEditLogs = processSingleEditLog(data.schedules, genericEditLogs, idCounter);
	let defaultScheduleEditLogs = processSingleEditLog(
		data.defaultSchedules,
		genericEditLogs,
		idCounter
	);
	let scheduleOverrideEditLogs = processSingleEditLog(data.overrides, genericEditLogs, idCounter);

	// TODO: unify type defs
	let allItems: { editLog: IEditLogBase; id: number }[] = $derived(
		[...genericEditLogs].sort(
			(a, b) => new Date(b.editLog.createdAt).getTime() - new Date(a.editLog.createdAt).getTime()
		)
	);
	let editorNames = $derived(new Map(data.editors.map((e) => [e.id, e.name])));
	let filterableEditors: string[] = [];
	for (const item of allItems) {
		const editorName = editorNames.get(item.editLog.editedBy) ?? item.editLog.editedBy;
		if (!filterableEditors.includes(editorName)) {
			filterableEditors.push(editorName);
		}
	}
	console.log(filterableEditors);
	function dataType(genericLog: {
		editLog: IEditLogBase;
		id: number;
	}):
		| 'announcement'
		| 'bulletin'
		| 'clubs'
		| 'contacts'
		| 'links'
		| 'schedule'
		| 'defaultSchedules'
		| 'scheduleOverrides'
		| 'shortLink' {
		if (announcementBoardEditLogs.find((a) => a.id === genericLog.id)) return 'announcement';
		if (bulletinBoardEditLogs.find((a) => a.id === genericLog.id)) return 'bulletin';
		if (clubEditLogs.find((a) => a.id === genericLog.id)) return 'clubs';
		if (contactEditLogs.find((a) => a.id === genericLog.id)) return 'contacts';
		if (linkEditLogs.find((a) => a.id === genericLog.id)) return 'links';
		if (scheduleEditLogs.find((a) => a.id === genericLog.id)) return 'schedule';
		if (defaultScheduleEditLogs.find((a) => a.id === genericLog.id)) return 'defaultSchedules';
		if (scheduleOverrideEditLogs.find((a) => a.id === genericLog.id)) return 'scheduleOverrides';
		throw Error('No matching typed edit log could be found');
	}
	function locateEditLog<T>(
		editLogs: { editLog: IEditLog<T>; id: number }[],
		id: number
	): IEditLog<T> {
		const editLog = editLogs.find((a) => a.id === id);
		if (editLog === undefined) throw new Error('Could not locate edit log');
		return editLog.editLog;
	}
	let editorPfps = $derived(new Map(data.editors.map((e) => [e.id, e.pfp])));
	let scheduleNames = $derived(
		new Map([
			...data.schedules.results.map((s) => [s.data.id, s.data.name] as const),
			...data.bellSchedules.results.map((s) => [s.id, s.name] as const),
		])
	);
	async function getScheduleName(scheduleId: string): Promise<string> {
		let name: string = '<span class="font-bold italic">Name Not Found</span>';
		await fetch(`/api/v2/page_data/bellSchedules/bellSchedule/edit/${scheduleId}`)
			.then((res) => res.json())
			.then((data) => (name = data.result.name));
		return name;
	}
</script>

{#snippet table(
	genericLogs: {
		editLog: IEditLogBase;
		id: number;
	}[],
	dateFilter?: Date | null
)}
	<Table striped shadow>
		<TableHead>
			<TableHeadCell>Operation</TableHeadCell>
			<TableHeadCell>Edited By</TableHeadCell>
			<TableHeadCell>Edited At</TableHeadCell>
			<TableHeadCell>Type</TableHeadCell>
		</TableHead>
		<TableBody>
			{#each genericLogs as genericLog}
				{#if !dateFilter || dayjs(genericLog.editLog.createdAt).isSame(dayjs(dateFilter).utc(), 'day')}
					{@const operation = genericLog.editLog.operation}
					{@const editedBy = editorNames.get(genericLog.editLog.editedBy) ?? 'Unknown'}
					{@const editedOn = genericLog.editLog.createdAt}
					{@const type = dataType(genericLog)}
					{@const editorPfp = editorPfps.get(genericLog.editLog.editedBy)}
					{#if type === 'announcement'}
						<Edit {operation} {editedBy} {editedOn} {type} {editorPfp} displayName="Announcement">
							{@render announcementEdit(locateEditLog(announcementBoardEditLogs, genericLog.id))}
						</Edit>
					{/if}
					{#if type === 'bulletin'}
						<Edit {operation} {editedBy} {editedOn} {type} {editorPfp} displayName="Bulletin">
							{@render bulletinEdit(locateEditLog(bulletinBoardEditLogs, genericLog.id))}
						</Edit>
					{/if}
					{#if type === 'clubs'}
						<Edit {operation} {editedBy} {editedOn} {type} {editorPfp} displayName="Clubs">
							{@render clubEdit(locateEditLog(clubEditLogs, genericLog.id))}
						</Edit>
					{/if}
					{#if type === 'contacts'}
						<Edit {operation} {editedBy} {editedOn} {type} {editorPfp} displayName="Contact Info">
							{@render contactEdit(locateEditLog(contactEditLogs, genericLog.id))}
						</Edit>
					{/if}
					{#if type === 'links'}
						<Edit {operation} {editedBy} {editedOn} {type} {editorPfp} displayName="Links">
							{@render linkEdit(locateEditLog(linkEditLogs, genericLog.id))}
						</Edit>
					{/if}
					{#if type === 'schedule'}
						<Edit
							{operation}
							{editedBy}
							{editedOn}
							{type}
							{editorPfp}
							displayName="Saved Schedules"
						>
							{@render scheduleEdit(locateEditLog(scheduleEditLogs, genericLog.id))}
						</Edit>
					{/if}

					{#if type === 'defaultSchedules'}
						<Edit
							{operation}
							{editedBy}
							{editedOn}
							{type}
							{editorPfp}
							displayName="Default Schedules"
						>
							{@render defaultScheduleEdit(locateEditLog(defaultScheduleEditLogs, genericLog.id))}
						</Edit>
					{/if}
					{#if type === 'scheduleOverrides'}
						<Edit
							{operation}
							{editedBy}
							{editedOn}
							{type}
							{editorPfp}
							displayName="Schedule Override"
						>
							{@render scheduleOverrideEdit(locateEditLog(scheduleOverrideEditLogs, genericLog.id))}
						</Edit>
					{/if}
				{/if}
			{/each}
		</TableBody>
	</Table>
{/snippet}

{#snippet announcementEdit(editLog: IEditLog<IAnnouncement>)}
	<div class="text-lg italic"><QuoteOutline class="h-6 w-6 shrink-0" />{editLog.data.text}</div>
{/snippet}
{#snippet bulletinEdit(editLog: IEditLog<IBulletinBoardNote>)}
	<BoardNoteContent note={editLog.data as IBulletinBoardNote} />
{/snippet}
{#snippet clubEdit(editLog: IEditLog<IClub>)}
	<span class="text-lg">
		<div><span class="font-bold">Club Name:</span>{' '}{editLog.data.name}</div>
		<div><span class="font-bold">Description:</span>{' '}{editLog.data.desc}</div>
		<div><span class="font-bold">Day & Time:</span>{' '}{editLog.data.dayAndTime}</div>
		<div><span class="font-bold">Location:</span>{' '}{editLog.data.location}</div>
		<div><span class="font-bold">Advisor: </span>{' '}{editLog.data.advisor}</div>
		{#if editLog.data.instagram}<div>
				<span class="font-bold">Instagram: </span>{' '}{editLog.data.instagram}
			</div>{/if}
	</span>
{/snippet}
{#snippet contactEdit(editLog: IEditLog<ILinkCard>)}
	<LinkCardContent card={editLog.data as ILinkCard} />
{/snippet}
{#snippet linkEdit(editLog: IEditLog<ILinkCard>)}
	<LinkCardContent card={editLog.data as ILinkCard} />
{/snippet}
{#snippet scheduleEdit(editLog: IEditLog<IBellSchedule>)}
	<BellScheduleTable schedule={editLog.data as IBellSchedule} reactive={false} />
{/snippet}

{#snippet defaultScheduleEdit(editLog: IEditLog<IBellScheduleDefaults>)}
	{@const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']}
	{#each editLog.data.bellScheduleIDs as id, i}
		{@const scheduleName = scheduleNames.get(id)}
		<div>
			<span class="font-semibold">{days[i]}:</span>
			{#if scheduleName}
				{scheduleName}
			{:else}
				<span class="font-bold italic">Name Not Found</span>
			{/if}
		</div>
	{/each}
{/snippet}
{#snippet scheduleOverrideEdit(editLog: IEditLog<IBellScheduleOverride>)}
	<div>
		<span class="font-bold">Override Name:</span>{' '}{scheduleNames.get(editLog.data.scheduleId)}
	</div>
{/snippet}
<div class="mb-10 grid grid-cols-3">
	<div>
		<Datepicker bind:value={selectedDate} showActionButtons />
	</div>
	<Button class="mx-3 -translate-y-0.5 !bg-gray-700"
		>Users<ChevronDownOutline class="ms-2 h-6 w-6 text-white dark:text-white" /></Button
	>
	<Dropdown>
		{#each filterableEditors as editor}
			<DropdownItem>
				{editor}
			</DropdownItem>
		{/each}
	</Dropdown>
</div>
<Tabs>
	<TabItem open title="All">
		{@render table(allItems, selectedDate)}
	</TabItem>
	<TabItem title="Announcements">
		{@render table(announcementBoardEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Bulletin Board">
		{@render table(bulletinBoardEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Clubs">
		{@render table(clubEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Contacts">
		{@render table(contactEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Useful Links">
		{@render table(linkEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Schedule Defaults">
		{@render table(defaultScheduleEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Schedule Overrides">
		{@render table(scheduleOverrideEditLogs, selectedDate)}
	</TabItem>
	<TabItem title="Saved Schedules">
		{@render table(scheduleEditLogs, selectedDate)}
	</TabItem>
</Tabs>
