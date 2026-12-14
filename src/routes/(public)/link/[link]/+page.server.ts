import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { shortLinkModel } from '#api/short_link/model.ts';
import { shortLinkSuffixValidator } from '#api/short_link/validator.ts';

export const load = (async ({ locals, params }) => {
	if (!(await shortLinkSuffixValidator.isValid(params.link))) {
		return error(404, 'Not Found');
	}

	const link = await shortLinkModel(locals.mongodbConnection)
		.findOne({ suffix: params.link })
		.select('url uses')
		.exec();
	if (!link) return error(404, 'Not Found');

	link.uses += 1;
	link.save();

	return redirect(301, link.url, { external: true });
}) satisfies PageServerLoad;
