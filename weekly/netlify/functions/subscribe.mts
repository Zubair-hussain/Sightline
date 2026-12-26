import type { Config, Context } from '@netlify/functions';
import { handleSubscribe } from '../../lib/http.js';

export default (req: Request, context: Context): Promise<Response> => handleSubscribe(req, context.ip);

export const config: Config = { path: '/api/weekly/subscribe', method: 'POST' };
