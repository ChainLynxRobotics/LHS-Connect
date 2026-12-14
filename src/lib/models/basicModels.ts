import type { ISingleValue } from '#lib/types/basicTypes.ts';
import mongoose, { Connection, type Model } from 'mongoose';

export const singleValueSchema = new mongoose.Schema<ISingleValue>(
	{},
	{
		toJSON: {
			virtuals: true,
			// NOTE These have always been fine since lhsconnect has migrated to svelte and im not sure why
			// the ts compiler is claiming that we are deleting required fields if they dont seem to be required.
			// Maybe the mongoose type declarations are wrong? they also say that __t doesnt exist but it does, soooo?
			transform: function (doc, ret) {
				// @ts-ignore
				delete ret.__t;
				// @ts-ignore
				delete ret._id;
			},
		},
		toObject: {
			virtuals: true,
			transform: function (doc, ret) {
				// @ts-ignore
				delete ret.__t;
				// @ts-ignore
				delete ret._id;
			},
		},
		timestamps: true,
	}
);

/**
 * The base model for all the single doc information that will be stored in the database.
 *
 * This is its own model because the other types will use a discriminator to separate the different types of data.
 */
export function singleValueModel(conn: Connection): Model<ISingleValue> {
	return conn.models.SingleValue ?? conn.model('SingleValue', singleValueSchema);
}
