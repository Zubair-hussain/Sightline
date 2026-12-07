# Sightline Search Lab

A small beta search index that ranks pages with BM25 and **simulates** what happens next: impressions, clicks, CTR and average position, with plain-language reasons for each page. It is a simulation. It never contacts Google, Google Analytics or Search Console, and it never creates fake traffic anywhere.

- Rank: BM25 over title (x3), description (x2) and body, with a small stemmer.
- Results page: titles cut near 60 characters and snippets near 155, like a real results page.
- Simulated searchers: quick skimmers, careful readers and thorough researchers, using published click-through averages by position. Seeded, so runs are repeatable.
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
- **Vercel:** import the repository and set **Root Directory** to `search-lab`. No environment variables are needed.
