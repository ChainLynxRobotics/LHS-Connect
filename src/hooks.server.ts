import {
	deleteSessionTokenCookie,
	setSessionTokenCookie,
	validateAndRenewSession,
} from '#lib/auth/session.ts';
import connect from '#lib/db/mongodb.ts';
import type { Handle } from '@sveltejs/kit/hooks';
import { Permissions } from '#lib/auth/permissions.ts';
import { startFileClearInterval } from '#lib/db/s3.ts';
import { dev } from '$app/env';
import mongoose from 'mongoose';

// Ensure correct time zone
process.env.TZ = 'America/Los_Angeles';

// Start file clear interval (only in development)
if (dev) startFileClearInterval();
// In production, the files are cleared whenever a new file is uploaded to work in a serverless environment.

export const handle: Handle = async ({ event, resolve }) => {
	// Connect to MongoDB
	try { 
		if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 2) {
		await connect();
		console.log('Connected to MongoDB');
		} 
	} catch(err) {
		console.error('Failed to connect to MongoDB', err);
	}

	const token = event.cookies.get('session');
	const session = await validateAndRenewSession(token);
	event.locals.session = session;
 
	event.locals.permissions = new Permissions(session ? session : 0);

	if (session) setSessionTokenCookie(event.cookies, token!, session.expires);
	else if (token) deleteSessionTokenCookie(event.cookies);

	return resolve(event);
};
