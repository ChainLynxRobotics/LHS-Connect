import { USER_MODEL_NAME, userModel } from '#api/users/model.ts';
import type { ISession } from '#lib/types/session.ts';
import mongoose, { Connection, type Model, Types } from 'mongoose';

const sessionSchema = new mongoose.Schema<ISession & { _id: Buffer }>({
	_id: { type: Buffer, required: true },
	user: { type: Types.ObjectId, ref: USER_MODEL_NAME, required: true },
	expires: { type: Date, required: true, expires: 0 },
});
sessionSchema
	.virtual('id')
	.get(function () {
		return this._id;
	})
	.set(function (id: Buffer) {
		this._id = id;
	});

export function sessionModel(conn: Connection) {
	// NOTE: You have to create a userModel because
	// it is referenced by the sessionModel
	userModel(conn);
	return conn.models.Session ?? conn.model('Session', sessionSchema);
}
