# Sightline Search Lab

Live at <https://search-lab.sightaud.com>.

A small beta search index that ranks pages with BM25 and **simulates** what happens next: impressions, clicks, CTR and average position, with plain-language reasons for each page. The simulation never contacts Google, Google Analytics or Search Console, and it never creates fake traffic anywhere.

- Rank: BM25 over title (x3), description (x2) and body, with a small stemmer.
- Results page: titles cut near 60 characters and snippets near 155, like a real results page.
- Simulated searchers: quick skimmers, careful readers and thorough researchers, using published click-through averages by position. Seeded, so runs are repeatable.
- Live steps: each run plays back what it did (`lib/trace.ts`) with the real numbers, slowed down so people can follow it.
- Google indexing (`/google-indexing`): the one page that does contact Google. It submits a sitemap or pages with the visitor's own service account key, straight from their browser. The key never reaches this server, and a Content-Security-Policy limits the page to Google's APIs.
- Stateless: nothing is stored. Pages you add live only in your browser and the request.

```bash
cd search-lab
npm install
npm run dev      # http://localhost:3020
npm test
```

## Deploy

- **Docker:** `docker build -t search-lab search-lab && docker run -p 3020:3020 search-lab`
- **Render:** `render.yaml` in the repository root has a `search-lab` Docker service (health check `/healthz`).
- **Vercel:** import the repository and set **Root Directory** to `search-lab`. Set `IMAM_KEY` to a long random value to lock the API to this site's own pages (see `middleware.ts`), and `NEXT_PUBLIC_SITE_URL` to your own address so canonical links, `robots.txt` and `sitemap.xml` use it.
