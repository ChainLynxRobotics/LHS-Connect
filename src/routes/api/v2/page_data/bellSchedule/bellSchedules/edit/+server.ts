import { editRootEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { bellScheduleModel } from '../../model';
import { bellScheduleValidator } from '../../validator';
import type { RequestEvent } from './$types';

export const { GET, POST } = editRootEndpoints<RequestEvent>(
	'orderedListValue',
	bellScheduleModel,
	bellScheduleValidator
);
