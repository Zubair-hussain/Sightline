import { handleHealth } from '../lib/http.js';

export const GET = (): Response => handleHealth();
