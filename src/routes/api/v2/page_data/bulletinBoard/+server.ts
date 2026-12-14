import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { bulletinBoardNoteModel } from './model';

export const GET: RequestHandler = async ({ locals }) => {
	const docs = await bulletinBoardNoteModel(locals.mongodbConnection)
		.find()
		.sort({ order: 'asc' })
		.exec();

	return json({
		notes: docs.map((doc) => doc.toObject()),
	});
};
