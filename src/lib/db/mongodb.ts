import { MONGO_DB_URI } from '$app/env/private';
import mongoose, { Connection } from 'mongoose';
import { dev } from '$app/env';

export default async function connect() {
	// NOTE These have always been fine since lhsconnect has migrated to svelte and im not sure why
	// the ts compiler is claiming that we are deleting required fields if they dont seem to be required.
	// Maybe the mongoose type declarations are wrong?
	const db = dev ? 'dev' : 'prod';
	let conn = mongoose.createConnection(MONGO_DB_URI, { dbName: db });
	mongoose.set('toJSON', {
		virtuals: true,
		versionKey: false,
		transform: function (doc: any, ret: any) {
			// @ts-ignore
			delete ret._id;
		},
	});
	mongoose.set('toObject', {
		virtuals: true,
		versionKey: false,
		transform: function (doc: any, ret: any) {
			// @ts-ignore
			delete ret._id;
		},
	});
	return conn;
}

export async function getFileBucket(conn: Connection) {
	if (!conn.db) await connect();
	if (!conn.db) throw new Error('MongoDB connection failed');
	return new mongoose.mongo.GridFSBucket(conn.db, { bucketName: 'files' });
}
