# Project

Website for Speedway 146, a go-kart track in Baytown, Texas: race tickets, party packages and add-ons in one cart, paid through Stripe, with customer accounts and a staff panel. React, prerendered per route, on Supabase.

- The repo is `baytowngocarts-com`, but the live domain is spelled `baytowngokarts.com`. Never "fix" either spelling.
- Read `Checkout.md` before touching prices, promo codes, orders, the edge functions or any email.

## Commands

```bash
npm install
cp .env.example .env    # then set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
npm run build           # client build, SSR build of src/EntryServer.jsx, then scripts/prerender.js
npm run format:check
npm run lint
```

The functions in `supabase/functions` read their Stripe and Resend keys from the Supabase project, not from `.env`.

## Caching

`/assets` and `/images` are served immutable for a year, so any failure sticks. Keep these guards:

- A missing file under `/assets` goes to `api/asset-missing.js`, never the 404 page. A cached 404 would break that file for a year.
- A photo that fails is asked for once more under a new query string (`src/services/images/PhotoRecoveryService.js`). Otherwise the browser replays the failure.
- A tab left open across a deploy asks for chunks that are gone. `src/services/routes/ChunkRecoveryService.js` reloads once per tab, and the allowance is tied to the chunk that failed, so another loader succeeding can't hand it back.
- A stylesheet that fails is asked for again under a new query string, on the same page: at most three asks, at once, then after 3.4 s and 14 s, sooner if the connection comes back or the tab is shown again. They are spread out because a cell handover or cut-off response loses the file, and a second ask in the same instant fails the same way.
- After a failed ask the sheet is fetched past the cache. Only an answer (a 404 from `api/asset-missing`, meaning the build moved on) reloads the page, once per tab. A request that fails outright is the connection, so the page stays and the sheet is asked for again.
- Once the asks are spent, or the tab already reloaded, show the notice with a button: that sheet is the whole design past the first screen. The failure waits on the asks, not a clock, so a late sheet is not reported as lost.
- The Barlow weights the first screen doesn't use are attached after the page lands, marked optional (`src/services/fonts/FontService.js`). A marked sheet gets the same three spread asks as any other, and never a reload or the notice: reloading a settled page over three font weights is worse than the 400 fallback. It is the one sheet asked for after the page has settled, so what loses it is a handover or a closing tab rather than a bad build, and a failure still waiting on an ask when the visitor leaves is dropped instead of reported, the way a waiting photo's is. Once its asks are spent the failure is reported like any other.

## Performance

- First-paint CSS is inlined with Beasties, keeping rules keyed on `data-` and `aria-` attributes, since those states only show after load.
- The Supabase SDK is imported on first use, so a visitor with no account and no cart never downloads it.
- Ambient motion waits until the page has arrived and gone idle. The WebGL particles stay still on a software renderer.
- Page views go to the `site_traffic` table, minus crawlers and PageSpeed runs.
