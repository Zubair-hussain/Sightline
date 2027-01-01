export const dynamic = 'force-dynamic';
export function GET() { return Response.json({ ok: true, service: 'search-lab', commit: process.env.SIGHTLINE_COMMIT }); }
