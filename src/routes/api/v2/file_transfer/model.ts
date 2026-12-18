import mongoose, { Connection } from 'mongoose';
import type { IUploadedFile } from './types';

export const uploadedFileSchema = new mongoose.Schema<IUploadedFile>({
	key: { type: String, required: true, unique: true, maxlength: 512 },
	name: { type: String, required: true, maxlength: 256 },
	size: { type: Number, required: true },
	uploadedAt: { type: Date, default: Date.now },
	code: { type: String, required: true, maxlength: 9 },
	url: { type: String, required: true, maxlength: 1024 },
});

export function uploadedFileModel(conn: Connection) {
	return conn.model('UploadedFile', uploadedFileSchema);
}
