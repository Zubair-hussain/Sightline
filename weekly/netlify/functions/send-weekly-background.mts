import { liveRunDeps } from '../../lib/runtime.js';
import { runWeekly } from '../../lib/weekly-run.js';
import { fromEdge } from '../../lib/gate.js';

// The -background suffix makes Netlify run this asynchronously for up to 15 minutes.
export default async (req: Request): Promise<void> => {
  let deps;
  try { deps = liveRunDeps(); } catch (err) { console.error((err as Error).message); return; }
  if (!fromEdge(req, deps.env.originSecret)) { console.error('Rejected a call without the origin key.'); return; }
  const summary = await runWeekly(deps, 20);
  console.log('Weekly run:', JSON.stringify(summary));
};
