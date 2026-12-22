import type { Metadata } from 'next';
import loaves from '../data/loaves.json';

const origin = process.env.ORIGIN!;
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: 'Harbour Street Bakery: bread, cakes and coffee',
  alternates: { canonical: '/', languages: { 'en-UK': '/', fr: '/fr' } as Record<string, string> },
  openGraph: { title: 'Harbour Street Bakery', description: 'Bread baked every morning on Harbour Street, with cakes and coffee.', type: 'website', url: '/', images: '/missing-share-image.png' },
};
const brokenJsonLd = '{"@context":"https://schema.org","@type":"Bakery","name":"Harbour Street Bakery",}';

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: brokenJsonLd }} />
      <h1>Harbour Street Bakery</h1>
      <div id="late" suppressHydrationWarning />
      <h1>Baked this morning</h1>
      <p>We bake 14 kinds of bread from 4 am. The rye takes two days, because the starter is fed twice.</p>
      <p className="faint">Open Tuesday to Sunday, 7 am to 3 pm. Closed on Monday.</p>
      <img src="/bread.bmp" width={600} height={400} />
      <p><a href="/no-such-page">See the full menu</a>, or <a href="/old-1">read about the starter</a>.</p>
      <p>To order a cake <a href="/cakes">click here</a>. <a href="/basket"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 6h16l-2 12H6z" /></svg></a></p>
      <form action="/order"><input type="text" name="phone" /><button>Order</button></form>
      <h2>All 120 loaves</h2>
      <ul>{loaves.map((loaf) => <li key={loaf}>{loaf}</li>)}</ul>
      <script src="/app.js" />
    </>
  );
}
