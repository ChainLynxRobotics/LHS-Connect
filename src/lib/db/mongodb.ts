import { MONGO_DB_URI } from '$app/env/private';
import mongoose from 'mongoose';
import { dev } from '$app/env';

export default async function connect() {
	// NOTE These have always been fine since lhsconnect has migrated to svelte and im not sure why
	// the ts compiler is claiming that we are deleting required fields if they dont seem to be required.
	// Maybe the mongoose type declarations are wrong?
	mongoose.set('toJSON', {
		virtuals: true,
		versionKey: false,
		transform: function (doc, ret) {
			// @ts-ignore
			delete ret._id;
		},
	});
	mongoose.set('toObject', {
		virtuals: true,
		versionKey: false,
		transform: function (doc, ret) {
			// @ts-ignore
			delete ret._id;
		},
	});
	const db = dev ? 'dev' : 'prod';
	return mongoose.connect(MONGO_DB_URI, { dbName: db });
}

export async function getFileBucket() {
	if (!mongoose.connection.db) await connect();
	if (!mongoose.connection.db) throw new Error('MongoDB connection failed');
	return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'files' });
}
