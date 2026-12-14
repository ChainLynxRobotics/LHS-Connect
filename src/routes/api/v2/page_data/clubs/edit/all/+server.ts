import { editAllEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { clubModel } from '../../model';
import { clubValidator } from '../../validator';
import type { RequestEvent } from './$types';

export const { GET, POST } = editAllEndpoints<RequestEvent>('listValue', clubModel, clubValidator);
