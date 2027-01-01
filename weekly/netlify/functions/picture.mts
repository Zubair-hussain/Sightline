import type { Config, Context } from '@netlify/functions';
import { blobCounter } from '../../lib/blob-counter.js';
import { handlePicture, pictureDeps } from '../../lib/picture.js';

export default (req: Request, context: Context): Promise<Response> => handlePicture(req, pictureDeps(blobCounter()), context.ip);

export const config: Config = { path: '/api/og-image', method: ['GET', 'POST'] };
