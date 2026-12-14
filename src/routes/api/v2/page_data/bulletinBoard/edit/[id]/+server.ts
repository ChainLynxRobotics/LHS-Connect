import { editIndividualItemEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { bulletinBoardNoteModel } from '../../model';
import { bulletinBoardNoteValidator } from '../../validator';
import type { RequestEvent } from './$types';

export const { GET, PATCH, DELETE } = editIndividualItemEndpoints<RequestEvent>(
	'orderedListValue',
	bulletinBoardNoteModel,
	bulletinBoardNoteValidator
);
