import { editRootEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { bulletinBoardNoteModel } from '../model';
import { bulletinBoardNoteValidator } from '../validator';
import type { RequestEvent } from './$types';

export const { GET, POST } = editRootEndpoints<RequestEvent>(
	'orderedListValue',
	bulletinBoardNoteModel,
	bulletinBoardNoteValidator
);
