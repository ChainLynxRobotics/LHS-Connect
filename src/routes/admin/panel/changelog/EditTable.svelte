<script lang="ts">
	import { Table, TableBody, TableHead, TableHeadCell, Tabs, TabItem } from 'flowbite-svelte';
	import { QuoteOutline } from 'flowbite-svelte-icons';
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
	let shortLinkEditLogs = processSingleEditLog(data.shortLinks, genericEditLogs, idCounter);

	// TODO: unify type defs
	let allItems: { editLog: IEditLogBase; id: number }[] = $derived(
		[...genericEditLogs].sort(
			(a, b) => new Date(b.editLog.createdAt).getTime() - new Date(a.editLog.createdAt).getTime()
		)
	);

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
		if (shortLinkEditLogs.find((a) => a.id === genericLog.id)) return 'shortLink';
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
	let editorNames = $derived(new Map(data.editors.map((e) => [e.id, e.name])));
	let editorPfps = $derived(new Map(data.editors.map((e) => [e.id, e.pfp])));
</script>

{#snippet table(
	genericLogs: {
		editLog: IEditLogBase;
		id: number;
	}[]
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
				{@const operation = genericLog.editLog.operation}
				{@const editedBy = editorNames.get(genericLog.editLog.editedBy) ?? 'Unknown'}
				{@const editedOn = genericLog.editLog.createdAt}
				{@const type = dataType(genericLog)}
				{@const editorPfp = editorPfps.get(genericLog.editLog.editedBy)}
				{#if type === 'announcement'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render announcementEdit(locateEditLog(announcementBoardEditLogs, genericLog.id))}
					</Edit>
				{/if}
				{#if type === 'bulletin'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render bulletinEdit(locateEditLog(bulletinBoardEditLogs, genericLog.id))}
					</Edit>
				{/if}
				{#if type === 'clubs'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render clubEdit(locateEditLog(clubEditLogs, genericLog.id))}
					</Edit>
				{/if}
				{#if type === 'contacts'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render contactEdit(locateEditLog(contactEditLogs, genericLog.id))}
					</Edit>
				{/if}
				{#if type === 'links'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render linkEdit(locateEditLog(linkEditLogs, genericLog.id))}
					</Edit>
				{/if}
				{#if type === 'schedule'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render scheduleEdit(locateEditLog(scheduleEditLogs, genericLog.id))}
					</Edit>
				{/if}
				<!--			
				{#if type === 'defaultSchedules'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render defaultScheduleEdit(locateEditLog(defaultScheduleEditLogs, genericLog.id))}
					</Edit>
				{/if}
				{#if type === 'scheduleOverrides'}
					<Edit {operation} {editedBy} {editedOn} {type} {editorPfp}>
						{@render scheduleOverrideEdit(locateEditLog(scheduleOverrideEditLogs, genericLog.id))}
					</Edit>
				{/if}-->
			{/each}
		</TableBody>
	</Table>
{/snippet}

{#snippet announcementEdit(editLog: IEditLog<IAnnouncement>)}
	<div class="text-lg"><QuoteOutline class="h-6 w-6 shrink-0" />{editLog.data.text}</div>
{/snippet}
{#snippet bulletinEdit(editLog: IEditLog<IBulletinBoardNote>)}
	<BoardNoteContent note={editLog.data as IBulletinBoardNote} />
{/snippet}
{#snippet clubEdit(editLog: IEditLog<IClub>)}
	<span class="text-lg">
		<div>Club Name: {editLog.data.name}</div>
		<div>Description: {editLog.data.desc}</div>
		<div>Day & Time: {editLog.data.dayAndTime}</div>
		<div>Location: {editLog.data.location}</div>
		<div>Advisor: {editLog.data.advisor}</div>
		<div>Instagram: {editLog.data.instagram}</div>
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
<!-- Differing types are saved, TODO: fix
{#snippet defaultScheduleEdit(editLog: IEditLog<IBellScheduleDefaults>)}
	<BellScheduleTable schedule={editLog.data as IBellScheduleDefaults} reactive={false} />
{/snippet}
{#snippet scheduleOverrideEdit(editLog: IEditLog<IBellScheduleOverride>)}
	<BellScheduleTable schedule={editLog.data as IBellScheduleOverride} reactive={false} />
{/snippet}-->

<Tabs>
	<TabItem open title="All">
		{@render table(allItems)}
	</TabItem>
	<TabItem title="Announcements">
		{@render table(announcementBoardEditLogs)}
	</TabItem>
	<TabItem title="Bulletin Board">
		{@render table(bulletinBoardEditLogs)}
	</TabItem>
	<TabItem title="Clubs">
		{@render table(clubEditLogs)}
	</TabItem>
	<TabItem title="Contacts">
		{@render table(contactEditLogs)}
	</TabItem>
	<TabItem title="Useful Links">
		{@render table(linkEditLogs)}
	</TabItem>
	<TabItem title="Schedule Defaults">
		{@render table(defaultScheduleEditLogs)}
	</TabItem>
	<TabItem title="Schedule Overrides">
		{@render table(scheduleOverrideEditLogs)}
	</TabItem>
	<TabItem title="Saved Schedules">
		{@render table(scheduleEditLogs)}
	</TabItem>
</Tabs>
