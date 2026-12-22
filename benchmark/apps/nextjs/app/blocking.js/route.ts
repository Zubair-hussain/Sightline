export const dynamic = 'force-dynamic';

export async function GET() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return new Response('/* loads before the page can draw */', { headers: { 'content-type': 'text/javascript' } });
}
