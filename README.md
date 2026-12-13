# Rex Unfold — The Interactive Proposal Experience

**Active Client Proposal:** *The Growth Menu* for **One Cheese Away** (Maskan, Gulshan-e-Iqbal, Karachi)  
**Agency:** **Rex Media** — *Strategy. Creativity. Digital Growth.* (`https://www.rexmedia.ae` · `contact@rexmedia.ae` · `+92310290090`)

---

## 1. Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.  
To skip the preloader & unboxing sequence during testing or demos, append `?autostart=1`:

```
http://localhost:3000/?autostart=1
```

Run pure business logic unit tests:

```bash
npx --yes tsx --test src/utils/calculators.test.ts
```

Run TypeScript check and production build:

```bash
npm run lint
npm run build
```

---

## 2. Editing Client Configuration & Adding New Proposals

All proposal content, brand colors, statistics, service scopes, pricing, and asset paths live in:

`src/config/proposals.ts`

To add a new proposal (e.g. `pitch.rexmedia.ae/greenhouse`, `/feen`, `/gohar`):

1. Duplicate `ONE_CHEESE_AWAY_CONFIG` in `src/config/proposals.ts` as a new typed `ProposalClientConfig` object.
2. Customize `slug`, `clientName`, `proposalName`, `colors`, `instagramSnapshot`, `competitors`, `specialsMenu`, `commercial`, and `assetManifest`.
3. Register the new object inside `PROPOSAL_REGISTRY`.
4. Visitors can access it directly at `https://pitch.rexmedia.ae/<slug>` or via `?client=<slug>`.

---

## 3. Updating Pricing & Optional Services

- Base retainer pricing (`baseRetainerPkr: 200000`) is defined in `src/config/proposals.ts` under `commercial.baseRetainerPkr`.
- Optional services (`commercial.optionalRequirements`) accept `configuredPricePkr: number | null`. When `null`, the UI automatically displays `"Custom quotation required."` without silently altering the PKR 200,000 base retainer.

---

## 4. Replacing Images, Videos & Logos

- **Client Logo:** Replace `/public/assets/aistudio/...` or update `clientLogoUrl` in `src/config/proposals.ts`.
- **Rex Media Dinosaur Mark:** `src/components/brand/RexDinosaurMark.tsx` preserves fixed silhouette proportions. Swap its `<svg>` path with your exact vector path when deploying.
- **Photography & Video Previews:** Place shoot stills/videos in `public/assets/media/` and update `campaignConcepts`, `brandFaceSeries`, `specialsMenu`, and `assetManifest` in `src/config/proposals.ts`.

---

## 5. Production Build & Free Static Hosting Deployment

This application builds to a 100% static bundle (`dist/`) with **zero mandatory backend, paid API, database, or Framer subscription requirements**:

```bash
npm run build
```

Deploy `dist/` to any free static hosting tier (subject to provider commercial-use limits), such as:
- **Cloudflare Pages** (Build command: `npm run build`, Output directory: `dist`)
- **Vercel** or **Netlify** (Static Vite preset, Output directory: `dist`)

Ensure SPA routing rewrites all unknown paths (e.g., `/onecheeseaway`, `/greenhouse`) to `/index.html` so slug-based routing works cleanly.

---

## 6. Connecting `pitch.rexmedia.ae` Without Disturbing Framer or Zoho Mail

To host proposals on `pitch.rexmedia.ae` **without affecting** `www.rexmedia.ae` (Framer) or email (`contact@rexmedia.ae`):

1. **Do not** modify `@` (apex `A` records), `www` (`CNAME`), `MX` records, `SPF`, `DKIM`, or `DMARC` `TXT` records in your DNS zone.
2. Add **only one new subdomain DNS record**:
   - **Type:** `CNAME`
   - **Host / Name:** `pitch`
   - **Value / Target:** Your static host target (e.g., `<your-project>.pages.dev` or `cname.vercel-dns.com`)
3. Add `pitch.rexmedia.ae` as a custom domain inside your static host dashboard.

---

## 7. Privacy, Analytics & Confidentiality Note

- Optional analytics (`src/utils/analytics.ts`) are **disabled by default** and contain no fingerprinting or hidden personal data collection.
- `index.html` includes `<meta name="robots" content="noindex, nofollow" />` to discourage search engine indexing.
- **Important Security Note:** `noindex`/`nofollow` directives and client-side checks do **not** provide true confidentiality. If strict access protection is required for sensitive proposals, enable **hosting-level authentication** (e.g., Cloudflare Access or basic HTTP auth at the edge) rather than a frontend JavaScript password prompt.
