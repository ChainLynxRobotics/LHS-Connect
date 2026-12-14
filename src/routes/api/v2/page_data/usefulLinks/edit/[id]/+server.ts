import { editIndividualItemEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { usefulLinksLinkCardModel } from '../../model';
import { linkCardValidator } from '../../validator';
import type { RequestEvent } from './$types';

export const { GET, PATCH, DELETE } = editIndividualItemEndpoints<RequestEvent>(
	'orderedListValue',
	usefulLinksLinkCardModel,
	linkCardValidator
);
