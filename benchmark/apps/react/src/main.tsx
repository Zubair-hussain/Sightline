// The bakery test site as a React single-page app: the browser builds the page.
import { createRoot } from 'react-dom/client';
import loaves from './loaves.json';
import './index.css';

const origin = import.meta.env.VITE_ORIGIN as string;
const PAGES: Record<string, string> = { '/starter': 'Our starter', '/cakes': 'Cakes to order', '/basket': 'Your basket', '/fr': 'Boulangerie' };
const brokenJsonLd = '{"@context":"https://schema.org","@type":"Bakery","name":"Harbour Street Bakery",}';

function Home() {
  return (
    <>
      <link rel="canonical" href={`${origin}/`} />
      <link rel="alternate" hrefLang="en-UK" href={`${origin}/`} />
      <link rel="alternate" hrefLang="fr" href={`${origin}/fr`} />
      <meta property="og:title" content="Harbour Street Bakery" />
      <meta property="og:description" content="Bread baked every morning on Harbour Street, with cakes and coffee." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${origin}/`} />
      <meta property="og:image" content={`${origin}/missing-share-image.png`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: brokenJsonLd }} />
      <h1>Harbour Street Bakery</h1>
      <div id="late" />
      <h1>Baked this morning</h1>
      <p>We bake 14 kinds of bread from 4 am. The rye takes two days, because the starter is fed twice.</p>
      <p className="faint">Open Tuesday to Sunday, 7 am to 3 pm. Closed on Monday.</p>
      <img src="/bread.bmp" width={600} height={400} />
      <p><a href="/no-such-page">See the full menu</a>, or <a href="/old-1">read about the starter</a>.</p>
      <p>To order a cake <a href="/cakes">click here</a>. <a href="/basket"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 6h16l-2 12H6z" /></svg></a></p>
      <form action="/order"><input type="text" name="phone" /><button>Order</button></form>
      <h2>All 120 loaves</h2>
      <ul>{loaves.map((loaf) => <li key={loaf}>{loaf}</li>)}</ul>
    </>
  );
}

function Page({ title }: { title: string }) {
  return <><title>{`${title}: Harbour Street Bakery`}</title><meta name="description" content={`${title} at Harbour Street Bakery, open from Tuesday to Sunday on the harbour.`} /><h1>{title}</h1><p>More from the bakery.</p><a href="/">Back to the bakery</a></>;
}

const path = location.pathname;
createRoot(document.getElementById('root')!).render(path === '/' ? <Home /> : <Page title={PAGES[path] ?? 'Not found'} />);
