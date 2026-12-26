import { handleSubscribe } from '../../lib/http.js';

/** The Vercel copy of the weekly backend. Same code and database as the Netlify one. */
export const POST = (req: Request): Promise<Response> => handleSubscribe(req);
