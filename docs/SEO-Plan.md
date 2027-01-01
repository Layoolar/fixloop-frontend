# SEO and public pages plan: Chattaloop

> Written 2027-01-01 on branch `feat/seo-pages`. Applies to the public site in this repo (chattaloop.com). Signed-in pages stay `noindex`.
> Related: product roadmap `fixloop-api/docs/Roadmap.md`, WooCommerce plan `fixloop-api/docs/WooCommerce-Plan.md`. Customer docs (`src/content/docs.tsx`) are owned by the docs session on `feat/docs`: this plan doesn't edit them.

## Positioning

An AI support agent that answers customers on WhatsApp, Telegram, Slack and helpdesks. It drafts every reply for a person to approve. For software teams, it also investigates issues in their own GitHub and database (read-only) and opens fix pull requests. WooCommerce shops come next (order status and tracking).

Who it's for, in order: startup and SaaS founders (technical or not), software teams supporting B2B clients in chat groups, and soon WooCommerce shops.

## What holds the site back today

- **One page.** Everything sits on `/` (plus `/docs`), so no single page can rank for "WhatsApp support agent", "AI support for SaaS" and "support to bug fix" at the same time.
- **The title speaks to developers only:** "AI support agent that runs in your GitHub". Non-technical founders, who can now start without GitHub, don't see themselves in it.
- **Placeholder pricing is live:** `[PLAN NAME]` / `[YOUR PRICE]` show on the public page.
- **Mixed message:** the final call to action says "Connect a repo", but setup now starts with a channel and no GitHub.
- **Missing pages:** no About, Privacy policy, Contact or Pricing page. Terms is a draft doc. Meta (WhatsApp), Slack's app directory and WordPress.org all ask for a privacy policy link.
- **Structured data gaps:** the visible FAQ has no `FAQPage` data, the `Organization` entry has no logo, and there is one social image for every page.
- **No search tools:** no Search Console, Bing Webmaster Tools or site analytics yet. The internal setup funnel only covers signed-in setup.

## Keyword themes

- **Main:** AI customer support agent, WhatsApp AI support agent, WhatsApp customer support bot, Telegram support bot, AI support for SaaS, customer support automation for startups, AI replies with human approval.
- **Software teams:** support ticket investigation, support to engineering handoff, AI bug triage from support tickets, read-only database access for AI agents.
- **Later (once built):** WooCommerce order status chatbot, WooCommerce AI chat, "where is my order" automation.
- **Comparisons (later, facts checked and dated):** Intercom Fin alternative, Zendesk AI alternative.

## Rules for every public page

- Every claim matches the docs and the code (same rule as the landing page today). No features that aren't built.
- No made-up customers, logos, numbers or testimonials.
- One H1 per page that matches what people search, a unique title and description (`Primary phrase | Chattaloop`), a canonical link through `pageMetadata()` in `src/lib/seo.ts`, internal links to related pages and to sign-up.
- A page without real content stays out of the nav and the sitemap (`noindex`) until it's ready.
- Plain words first; technical detail lower on the page or in docs.
- Legal pages marked "draft, requires legal review" until the founder has them reviewed.

## Phase 1: Fix the foundations (this session)

- [x] New home title and description for everyone, not only developers (e.g. "AI support agent for WhatsApp, Telegram and Slack | Chattaloop")
- [x] Hero and final call to action match the new setup: start with a channel, add GitHub later
- [x] Pricing: "Free during early access" (founder decision 2027-01-01) on the home page and `/pricing`; placeholders removed
- [x] `FAQPage` structured data for the visible home FAQ; `Organization` gains a logo
- [x] Social images per page with `opengraph-image.tsx` (made by Next.js at build time), same look as `og.png`
- [x] Shared public header and footer (nav, legal links, VaultTec credit) used by every public page
- [x] Custom 404 page with links to home, docs and sign-up
- [x] Sitemap lists every public page with a last-changed date; drafts left out
- [x] Check: `/robots.txt`, `/sitemap.xml`, JSON-LD validity, one H1 per page, image alt text

## Phase 2: Company and legal pages (this session)

- [x] `/about`: what Chattaloop is, why it exists, VaultTec Limited, how we handle data (links to security docs). No personal data about the founder unless they provide it
- [x] `/privacy`: privacy policy (draft, requires legal review): what we collect, what we never receive, sub-processors (Anthropic, GitHub, Meta, Slack, Telegram, Resend, hosting), retention, deletion, contact
- [x] `/terms`: draft terms, marked draft and `noindex` until reviewed (the old `docs/terms` draft can be removed by the docs session)
- [x] `/contact`: support email (founder provides) and the booking link (`NEXT_PUBLIC_BOOKING_URL`) when set
- [x] `/security`: a short plain-words trust page (what runs where, read-only database, approval on every reply) linking to the full security docs
- [x] `/pricing`: free during early access, with what you pay GitHub and Anthropic directly; `Offer` data at price 0

## Phase 3: Landing pages by channel and audience (this session)

- [x] `/whatsapp`: WhatsApp AI support agent (our number today, your own number next; 24-hour reply window explained simply)
- [x] `/telegram`: Telegram support bot (shared bot, client groups, team group with Approve buttons)
- [x] `/slack`: Slack support agent (Add to Slack, client channels)
- [x] `/for/saas`: for software teams (investigations in your GitHub, read-only database, fix pull requests)
- [x] `/for/agencies`: for teams supporting B2B clients in chat groups (one group per client, client isolation)
- [x] `/for/woocommerce`: full page, indexed and in the sitemap (plugin ships with Phase 33); it replaced the waitlist page
- [x] Each page: the minimum content bar (intro with problem and outcome, 3–5 blocks, 3+ real FAQs with `FAQPage` data, `BreadcrumbList`, links to related pages and sign-up)
- [x] Home links to every landing page; footer "Solutions" list

## Phase 4: Content (later)

- [ ] `/guides` with a simple file-based publishing setup (MDX or TSX content, same style as docs), `Article` structured data, author and date
- [ ] First guides: "Add an AI support agent to WhatsApp", "Human-approved AI replies: why and how", "A read-only Postgres user for AI agents", "From support message to bug fix in one flow"
- [ ] Two good guides a month beats many thin ones; each links to a landing page and sign-up

## Phase 5: Listings and links (later, mostly founder)

- [ ] GitHub Marketplace listing for the open-source Action
- [ ] npm listing for the `fixloop` CLI (already planned)
- [ ] Slack App Directory (after the Slack app is approved)
- [ ] WordPress.org plugin listing (WooCommerce plan, Phase 33)
- [ ] Product Hunt launch; startup communities; founder and VaultTec profiles link to chattaloop.com with the same one-line description
- [ ] Comparison pages (Intercom Fin, Zendesk AI): facts checked against their public pages, dated, fair

## Social links

- [x] Footer and `/contact` show WhatsApp, Telegram, X, LinkedIn, TikTok, Instagram, YouTube, Facebook and GitHub links from `NEXT_PUBLIC_SOCIAL_*` (`src/lib/social.ts`, listed in `.env.example`). Each stays hidden until set; set ones are added to the `Organization` data as `sameAs`

## Phase 6: Measurement (founder sets up accounts; code in this session)

- [ ] Google Search Console and Bing Webmaster Tools: verify chattaloop.com, submit the sitemap (founder)
- [ ] Privacy-friendly page analytics (e.g. Vercel Analytics), no cookie banner needed; events for "Sign up" clicks per page
- [ ] Monthly: queries and pages from Search Console; add or improve pages from real searches
- [ ] Lighthouse on the production build: 90+ for SEO, Accessibility and Best Practices

## Checks on every deploy

- `/sitemap.xml` lists every public page and no drafts; `/robots.txt` points to it
- Every public page has a unique title, description, canonical link and social image
- JSON-LD passes Google's Rich Results Test
- Signed-in pages and drafts are `noindex`
- No placeholder text (`[`…`]`) on any indexed page
