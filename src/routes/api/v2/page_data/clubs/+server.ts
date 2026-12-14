import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { clubModel } from './model';

export const GET: RequestHandler = async ({ locals }) => {
	const docs = await clubModel(locals.mongodbConnection).find().exec();
	docs.sort((a, b) => a.name.localeCompare(b.name));

	return json({
		clubs: docs.map((doc) => doc.toObject()),
	});
};
