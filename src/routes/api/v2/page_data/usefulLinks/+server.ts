import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { usefulLinksLinkCardModel } from './model';

export const GET: RequestHandler = async ({ locals }) => {
	const docs = await usefulLinksLinkCardModel(locals.mongodbConnection)
		.find()
		.sort({ order: 'asc' })
		.exec();

	return json({
		cards: docs.map((doc) => doc.toObject()),
	});
};
