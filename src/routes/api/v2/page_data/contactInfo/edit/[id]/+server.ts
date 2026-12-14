import { editIndividualItemEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { linkCardValidator } from '#api/page_data/usefulLinks/validator.ts';
import { contactInfoLinkCardModel } from '../../model';
import type { RequestEvent } from './$types';

export const { GET, PATCH, DELETE } = editIndividualItemEndpoints<RequestEvent>(
	'orderedListValue',
	contactInfoLinkCardModel,
	linkCardValidator
);
