import type { Config } from '@netlify/functions';
import { handleHealth } from '../../lib/http.js';

export default (): Response => handleHealth();

export const config: Config = { path: '/healthz', method: 'GET' };
