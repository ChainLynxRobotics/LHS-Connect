import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { deleteSessionById, deleteSessionTokenCookie } from '#lib/auth/session.ts';

export const GET: RequestHandler = async ({ locals, cookies }) => {
	if (!locals.session) return redirect(302, '/admin/login');

	await deleteSessionById(locals.mongodbConnection, locals.session.id);
	deleteSessionTokenCookie(cookies);
	return redirect(302, '/admin/login');
};
