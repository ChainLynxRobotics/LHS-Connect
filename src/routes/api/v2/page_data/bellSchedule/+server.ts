import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { bellScheduleDefaultsModel, bellScheduleOverrideModel } from './model';
import type { IBellSchedule, IPopulatedBellScheduleOverride } from './types';

export const GET: RequestHandler = async ({ locals }) => {
	const defaultsDoc = await bellScheduleDefaultsModel(locals.mongodbConnection)
		.findOne()
		.populate('bellSchedules')
		.exec();
	// NOTE this function is a virtual of the bellschedule defaults. My only guess on why
	// the typescript compiler cant find it is because maybe its added at runtime?
	// @ts-ignore
	const defaults: IBellSchedule[] = defaultsDoc?.bellSchedules || [];

	const now = new Date();
	const startOfDay = new Date(now.setHours(0, 0, 0, 0));
	const oneWeekAhead = new Date(startOfDay.getTime() + 7 * 24 * 60 * 60 * 1000);
	const overridesDocs = await bellScheduleOverrideModel(locals.mongodbConnection)
		.find({
			date: { $gte: startOfDay.getTime(), $lt: oneWeekAhead.getTime() },
		})
		.populate('schedule')
		.exec();
	const overrides = overridesDocs.map(
		(doc) => doc.toObject() as unknown as IPopulatedBellScheduleOverride
	);

	return json({
		defaults,
		overrides,
	});
};
