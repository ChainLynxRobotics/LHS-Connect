import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { announcementModel } from './model';

export const GET: RequestHandler = async ({ locals }) => {
	const model = announcementModel(locals.mongodbConnection);
	const announcement = await model.findOne().exec();
	return json(announcement?.toObject() || {});
};
