import mongoose, { Connection } from 'mongoose';
import type { IAnnouncement } from './types';
import { singleValueModel } from '#lib/models/basicModels.ts';

export const announcementSchema = new mongoose.Schema<IAnnouncement>(
	{
		text: {
			type: String,
			maxLength: 512,
		},
	},
	{
		timestamps: true,
	}
);

/**
 * This is a key-value pair that stores the announcement, there will only be one of these.
 */
export function announcementModel(conn: Connection) {
	return singleValueModel(conn).discriminator('Announcement', announcementSchema);
}
