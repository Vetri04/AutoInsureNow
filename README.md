# AutoInsureNow 🐢

Shell-strong auto insurance comparison. Next.js 14 (App Router) + real aggregator API integration.

## Quick start (local dev)

```bash
cd autoinsurenow-app
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

Out of the box it uses the **mock provider** (realistic estimated rates by ZIP/age/vehicle). Set `QUOTE_PROVIDER=everquote` or `mediaalpha` once you have API credentials.

## Going live — full playbook

### 1. Get real quote data (aggregator signup)

You chose **aggregator API** as your quote source. The two major players:

| Provider | URL | Notes |
|---|---|---|
| **EverQuote** | https://www.everquotepro.com/publisher | Sign up as a publisher. Lead payouts $10–$40. Approval 3–10 business days. |
| **MediaAlpha** | https://www.mediaalpha.com/publishers | Real-time rate marketplace. Higher barrier but better CPMs. |
| QuinStreet | https://www.quinstreet.com/publishers | Alternative, larger enterprise focus. |

Apply to one or both. You'll need:
- A live website (deploy step 3 below gives you this)
- Business entity (LLC recommended for insurance verticals)
- Privacy policy + ToS (templates: termly.com, iubenda.com)
- Explanation of traffic source

Once approved, paste keys into Vercel env vars and set `QUOTE_PROVIDER=everquote`.

### 2. Register your domain

You said you need a domain. Recommended paths:

- **Cloudflare Registrar** (at-cost pricing, ~$10/yr for .com): https://dash.cloudflare.com/?to=/:account/domains/register
- **Namecheap**: https://www.namecheap.com/

Suggestions to check availability:
- `autoinsurenow.com` (primary target)
- `autoinsure-now.com`
- `getautoinsurenow.com`
- `autoinsurenow.io`
- `autoinsurenow.co`

### 3. Deploy to Vercel

```bash
# From the autoinsurenow-app directory:
npx vercel            # first-time: links & deploys preview
npx vercel --prod     # production deploy
```

Or use the Vercel dashboard:
1. Create account at https://vercel.com
2. Import Git repo (push this folder to GitHub first)
3. Framework auto-detected as Next.js
4. Add env vars from `.env.example`
5. Click Deploy

You'll instantly get `autoinsurenow.vercel.app`.

### 4. Attach your custom domain

In Vercel dashboard → your project → **Settings → Domains**:

1. Click **Add Domain**, enter `autoinsurenow.com`
2. Vercel shows the DNS records to add
3. At your registrar (Cloudflare/Namecheap):
   - Add an **A record**: `@` → `76.76.21.21`
   - Add a **CNAME**: `www` → `cname.vercel-dns.com`
4. DNS propagates in ~1–30 minutes
5. Vercel auto-issues free SSL cert

### 5. Environment variables in Vercel

Settings → Environment Variables → add each from `.env.example`:

```
QUOTE_PROVIDER=everquote
EVERQUOTE_API_KEY=...
EVERQUOTE_PUBLISHER_ID=...
LEAD_WEBHOOK_URL=https://hooks.zapier.com/...   (optional)
```

Redeploy after adding.

## Architecture

```
autoinsurenow-app/
├── app/
│   ├── api/quote/route.ts    # POST /api/quote — validates + fetches
│   ├── page.tsx              # Landing + form + results (client)
│   ├── TurtleLogo.tsx        # Premium animated SVG logo
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   └── quoteEngine.ts        # Pluggable providers: mock|everquote|mediaalpha
├── vercel.json
├── .env.example
└── package.json
```

## How the quote engine works

`lib/quoteEngine.ts` exposes a `QuoteProvider` interface. Three implementations:

1. **MockProvider** — Realistic algorithm factoring ZIP region, age, vehicle year, coverage type. Returns 8 sorted quotes. Perfect for development and preview before API approval.
2. **EverQuoteProvider** — POSTs lead data to EverQuote's API and normalizes the response.
3. **MediaAlphaProvider** — Posts to MediaAlpha's real-time quote marketplace.

`getProvider()` reads `QUOTE_PROVIDER` env var and returns the right one. Swap providers with a single env var change — no code edits.

## Next steps after launch

- [ ] Add a privacy policy + ToS page (required by aggregators)
- [ ] Set up Google Analytics / Plausible
- [ ] Submit sitemap to Google Search Console
- [ ] Run Lighthouse for Core Web Vitals
- [ ] Start SEO content: "best auto insurance in [state]" landing pages
- [ ] Add A/B testing on the CTA copy
- [ ] Integrate a CRM/email (Mailchimp, Resend) for lead follow-up

## Monetization expectations

At current CPLs (cost-per-lead) in auto insurance:
- 1k visitors/mo → ~$200–1,000/yr
- 10k visitors/mo → ~$5k–25k/yr
- 100k visitors/mo → ~$60k–300k/yr

SEO + paid search is the usual growth engine. Expect 3–6 months of content work before meaningful organic traffic.
