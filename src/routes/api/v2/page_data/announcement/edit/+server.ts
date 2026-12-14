import type { RequestEvent } from './$types';
import { editRootEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { announcementModel } from '../model';
import { announcementValidator } from '../validator';

export const { GET, POST } = editRootEndpoints<RequestEvent>(
	'singleValue',
	announcementModel,
	announcementValidator
);
