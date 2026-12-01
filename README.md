# CSES Offline PWA

Minimalist, offline-first Progressive Web App mirroring the **CSES Problem Set** (400 tasks across 18 categories + General Introduction) in CSES's exact light and dark UI — with bundled KaTeX math, local diagram images, and a plain per-problem idea scratchpad.

## Quick Start

```bash
npm install
npm run sync      # Fetches all 400 CSES problems & diagrams into public/data/ and public/files/
npm run dev       # Local dev server
npm run build     # Type-check & production PWA build into dist/
npm run preview   # Serve production build locally (add --host for LAN phone access)
```

## Installing on Your Phone (PWA)

1. Host the static `dist/` folder over HTTPS (e.g., private Cloudflare Pages, Vercel, or Netlify deployment — or serve locally over LAN with `npm run preview -- --host` to test).
2. Open the URL on your phone:
   - **Android (Chrome):** Menu (`⋮`) -> **Add to Home screen** / **Install app**.
   - **iOS (Safari):** Share -> **Add to Home Screen**.
3. Open the installed app once while online so the Service Worker precaches all 400 tasks, KaTeX fonts, and diagram PNGs (~1.24 MB total). After that, it works 100% offline.

## Updating the Problem Set

When CSES adds new problems, re-run:

```bash
npm run sync -- --force
npm run build
```

## Note on Attribution

All problem statements and diagrams belong to the [CSES Problem Set](https://cses.fi/problemset/) (Antti Laaksonen / University of Helsinki). Every task page links directly back to its original page on `cses.fi`.
