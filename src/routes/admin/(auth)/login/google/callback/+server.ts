import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { decodeIdToken, type OAuth2Tokens } from 'arctic';
import { google } from '#lib/auth/oauth.ts';
import { createSession, setSessionTokenCookie } from '#lib/auth/session.ts';
import { Permission, Permissions } from '#lib/auth/permissions.ts';
import { userModel } from '#api/users/model.ts';

export const GET: RequestHandler = async ({ locals, url, cookies }) => {
	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const storedState = cookies.get('google_oauth_state') ?? null;
	const codeVerifier = cookies.get('google_code_verifier') ?? null;
	if (code === null || state === null || storedState === null || codeVerifier === null) {
		return error(400, 'Missing code, state, or code verifier, please try again');
	}
	if (state !== storedState) {
		return error(400, 'Invalid state, please try again');
	}

	let tokens: OAuth2Tokens;
	try {
		tokens = await google.validateAuthorizationCode(code, codeVerifier);
	} catch (e) {
		// Invalid code or client credentials
		return error(400, 'Invalid code or client credentials, please try again');
	}
	const claims = decodeIdToken(tokens.idToken()) as any;

	const googleId = claims.sub as string;
	const name = claims.name as string;
	const email = claims.email as string;
	const pfp = claims.picture as string | undefined;
	
	const model = userModel(locals.mongodbConnection);
	const existing = await model.findOne({ googleId });
	if (existing) {
		const { token, expires } = await createSession(locals.mongodbConnection, existing._id);
		await existing.updateOne({ lastLogin: new Date(), name, email, pfp });
		setSessionTokenCookie(cookies, token, expires);
		return redirect(302, '/admin/panel');
	}

	const permissions = new Permissions();
	permissions.add(Permission.VIEW);

	const user = new model({
		googleId,
		name,
		email,
		pfp,
		permissions: permissions.get(),
		firstLogin: new Date(),
		lastLogin: new Date(),
	});

	await user.save();

	const { token, expires } = await createSession(locals.mongodbConnection, user._id);
	setSessionTokenCookie(cookies, token, expires);
	return redirect(302, '/admin/panel');
};
