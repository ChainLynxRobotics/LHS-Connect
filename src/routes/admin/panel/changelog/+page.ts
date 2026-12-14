import type { IShortLinkEditData } from '$api/changelog/shortLinkModel';
import type { IEditLog } from '$api/changelog/types';
import type { IAnnouncement } from '$api/page_data/announcement/types';
import type {
	IBellSchedule,
	IBellScheduleDefaults,
	IBellScheduleOverride,
} from '$api/page_data/bellSchedule/types';
import type { IBulletinBoardNote } from '$api/page_data/bulletinBoard/types';
import type { IClub } from '$api/page_data/clubs/types';
import type { ILinkCard } from '$api/page_data/usefulLinks/types';
import type { IUserName } from '$api/users/types';
import type { GetAllResults, GetResult } from '$lib/util/adminApiClient';
import type { PageLoad } from './$types';

export const load = (async (event) => {
	const announcement = (await (
		await event.fetch('/api/v2/changelog/announcement')
	).json()) as GetAllResults<IEditLog<IAnnouncement>>;
	const bulletin = (await (
		await event.fetch('/api/v2/changelog/bulletin')
	).json()) as GetAllResults<IEditLog<IBulletinBoardNote>>;
	const clubs = (await (await event.fetch('/api/v2/changelog/clubs')).json()) as GetAllResults<
		IEditLog<IClub>
	>;
	const contacts = (await (
		await event.fetch('/api/v2/changelog/contacts')
	).json()) as GetAllResults<IEditLog<ILinkCard>>;
	const links = (await (await event.fetch('/api/v2/changelog/links')).json()) as GetAllResults<
		IEditLog<ILinkCard>
	>;
	const schedules = (await (
		await event.fetch('/api/v2/changelog/schedule')
	).json()) as GetAllResults<IEditLog<IBellSchedule>>;
	const defaultSchedules = (await (
		await event.fetch('/api/v2/changelog/schedule/defaults')
	).json()) as GetAllResults<IEditLog<IBellScheduleDefaults>>;
	const scheduleOverrides = (await (
		await event.fetch('/api/v2/changelog/schedule/overrides')
	).json()) as GetAllResults<IEditLog<IBellScheduleOverride>>;
	const shortLinks = (await (
		await event.fetch('/api/v2/changelog/shortLinks')
	).json()) as GetAllResults<IEditLog<IShortLinkEditData>>;

	// TODO: This is ugly but i dont know how to do it better
	const editorIdSet = new Set(
		announcement.results
			.map((a) => a.editedBy)
			.concat(bulletin.results.map((b) => b.editedBy))
			.concat(clubs.results.map((c) => c.editedBy))
			.concat(contacts.results.map((c) => c.editedBy))
			.concat(links.results.map((l) => l.editedBy))
			.concat(schedules.results.map((s) => s.editedBy))
			.concat(defaultSchedules.results.map((d) => d.editedBy))
			.concat(scheduleOverrides.results.map((s) => s.editedBy))
			.concat(shortLinks.results.map((s) => s.editedBy))
	);
	const editorIds = [...editorIdSet];
	const editors = await Promise.all(
		editorIds.map(async (id) => {
			const name = (await (
				await event.fetch('/api/v2/users/name?docId=' + id)
			).json()) as GetResult<IUserName>;
			if (!name?.result?.name) {
				return { id, name: 'Unknown', pfp: undefined };
			}
			return { id, name: name.result.name, pfp: name.result.pfp };
		})
	);
	const bellSchedules = (await (
		await event.fetch('/api/v2/page_data/bellSchedule/bellSchedules/edit')
	).json()) as GetAllResults<IBellSchedule>;
	return {
		announcement,
		bulletin,
		clubs,
		contacts,
		links,
		schedules,
		defaultSchedules,
		overrides: scheduleOverrides,
		editors,
		shortLinks,
	};
}) satisfies PageLoad;
