import { editRootEndpoints } from '#api/page_data/commonEditEndpoints.ts';
import { clubModel } from '../model';
import { clubValidator } from '../validator';
import type { RequestEvent } from './$types';

export const { GET, POST } = editRootEndpoints<RequestEvent>('listValue', clubModel, clubValidator);
