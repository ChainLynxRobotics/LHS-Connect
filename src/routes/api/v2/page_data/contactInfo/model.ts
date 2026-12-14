import { Connection } from 'mongoose';
import { linkCardSchema } from '../usefulLinks/model';

// We can reuse the linkCardSchema from the usefulLinks model because it is the same structure
export function contactInfoLinkCardModel(conn: Connection) {
	return conn.model('ContactInfoLinkCard', linkCardSchema);
}
