import mongoose, { Connection } from 'mongoose';
import type { IContactUsMessage } from './types';

export const contactUsMessageSchema = new mongoose.Schema<IContactUsMessage>({
	name: { type: String, required: false, maxlength: 256 },
	email: { type: String, required: false, maxlength: 256 },
	type: { type: String, required: true, maxlength: 256 },
	message: { type: String, required: true, maxlength: 1024 },
});

export function contactUsMessageModel(conn: Connection) {
	return conn.model('ContactMessage', contactUsMessageSchema);
}
