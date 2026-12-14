import { editRootEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { bellScheduleOverrideModel } from '../../model';
import { bellScheduleOverrideValidator } from '../../validator';
import type { RequestEvent } from './$types';

export const { GET, POST } = editRootEndpoints<RequestEvent>(
	'listValue',
	bellScheduleOverrideModel,
	bellScheduleOverrideValidator
);
