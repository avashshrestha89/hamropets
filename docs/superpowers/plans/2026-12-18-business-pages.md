# Business Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every approved business in `vet_listings` gets its own page at `/vets/[slug]`, owners add services, products and photos at signup, and edit their page later through a private emailed link.

**Architecture:** Extend the existing `vet_listings` table (new columns, services and products as jsonb lists). Pure logic (slugs, limits, token hashing, text cleaning) lives in one tested file, `lib/business.js`. Pages, API routes and admin screens call it. Edit-link hashes live in a separate table that the public key cannot read.

**Tech Stack:** Next.js 13.5 Pages Router, plain JS, Supabase (direct, per file), Cloudflare R2 via `/api/upload`, Resend, Node built-in test runner (`node --test`, Node 22, no new dependencies).

**Spec:** https://claude.ai/artifact/9Qh8EiiFvG9YYqid8QxFbY ("HamroPets business pages: design for approval", approved 18 Dec 2026). Owner picks on its open questions: edits go live instantly, tier prices and limits as written, no emails to existing vets without asking again.

## Global Constraints

- Plain JavaScript, Pages Router, no TypeScript, no new npm dependencies.
- Branch `business-pages`. Push to remote `github`. Check each task on the Vercel preview, then merge to `main` once verified (owner's standing rule).
- Every new `pages/api/admin/*` route is wrapped in `withAdmin` and uses `SUPABASE_SERVICE_ROLE_KEY`.
- Public pages select explicit columns from `PUBLIC_COLUMNS`, never `select('*')`.
- Tier limits (photos / services / products): basic 3 / 3 / 0, verified 8 / 10 / 12, featured 8 / 10 / 12.
- Owner text is plain text. Any text put in an email is passed through `escapeHtml`.
- Back up before any schema or data change: table `backup_20261218_vet_listings`.
- Never print or log env values or edit tokens.
- Add every new indexable page type to the sitemap. Edit pages are `noindex`.

## Review Focus

- Private data on public pages (owner name, phone, email, token hash). Expected: absent from HTML and page props. Tested in Task 1 (`PUBLIC_COLUMNS`) and checked on the preview in Task 2.
- Two businesses with the same name and district. Expected: second gets `-2`. Task 1.
- Name in Devanagari or only symbols. Expected: slug falls back to `business` plus a number, never empty. Task 1.
- Wrong, old or reused edit link. Expected: plain 404, and an old link stops working once a new one is sent. Task 5.
- Over-limit lists, HTML in text, `javascript:` photo URLs. Expected: trimmed, shown as plain text, dropped. Task 1 and Task 4.
- Pending or rejected business at its slug. Expected: 404. Task 2.

---

### Task 1: Database changes and `lib/business.js`

**Files:**
- Create: `lib/business.js`, `tests/business.test.js`
- Modify: `package.json` (add script `"test": "node --test tests/"`)
- Database: migration via the Supabase tool

**Interfaces:**
- Produces, all exported from `lib/business.js`:
  - `TIER_LIMITS: { [tier]: { photos, services, products } }`
  - `PUBLIC_COLUMNS: string` (comma list: id, business_name, slug, category, phone, whatsapp, email, address, district, description, about, hours, google_maps_url, tier, verified, logo_url, cover_url, photos, services, products, created_at; no owner_* and no secrets)
  - `MEDIA_BASE = 'https://media.hamropets.com/'`
  - `slugify(name: string, district: string): string`
  - `uniqueSlug(base: string, taken: string[]): string`
  - `cleanText(value: unknown, max: number): string`
  - `normalizePhotos(list: unknown, tier: string): string[]`
  - `normalizeServices(list: unknown, tier: string): { name: string, price: string }[]`
  - `normalizeProducts(list: unknown, tier: string): { name: string, price: string, photo: string }[]`
  - `generateEditToken(): string` (43 chars, base64url of 32 random bytes) and `hashToken(token: string): string` (sha256 hex)
  - `escapeHtml(value: string): string`
  - `buildLocalBusinessJsonLd(listing: object, siteUrl: string): object`

- [ ] **Step 1: Write failing tests in `tests/business.test.js`** using `node:test` and `node:assert`. Test names and assertions:
  - `slugify joins name and district`: `slugify('Pet Care Clinic', 'Kathmandu') === 'pet-care-clinic-kathmandu'`
  - `slugify strips non-ASCII and symbols`: `slugify('पशु क्लिनिक!!', 'Lalitpur') === 'lalitpur'`; `slugify('!!!', '') === 'business'`
  - `slugify caps at 60 chars`
  - `uniqueSlug adds numbers`: taken `['a','a-2']` and base `'a'` gives `'a-3'`; free base returns unchanged
  - `cleanText trims, collapses spaces, caps length, returns '' for non-strings`
  - `normalizeServices drops empty names and trims to the tier limit`: 5 services on `basic` gives 3
  - `normalizeProducts returns [] on basic and caps verified at 12`
  - `normalizePhotos keeps only MEDIA_BASE urls`: `javascript:alert(1)` and `https://evil.com/a.jpg` are dropped
  - `token hash is stable and tokens are unique`: two `generateEditToken()` calls differ, are 43 chars, `hashToken(t)` is 64 hex chars and equals itself on a second call
  - `PUBLIC_COLUMNS has no owner or secret fields`: does not contain `owner_`, `token`
  - `escapeHtml escapes < > & " '`
  - `JSON-LD has @type LocalBusiness, name, telephone, url = siteUrl + /vets/ + slug`
- [ ] **Step 2: Run `npm test`.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement `lib/business.js`** with the signatures above. ESM `export`s, Node `crypto` for tokens.
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Database.** With the Supabase tool: read `vet_listings` columns first, then in one migration: create `backup_20261218_vet_listings` as a copy with RLS on; add to `vet_listings` `slug text unique`, `about text`, `hours text`, `cover_url text`, `services jsonb not null default '[]'`, `products jsonb not null default '[]'`; create `vet_listing_edit_tokens (listing_id` same type as `vet_listings.id` primary key references `vet_listings(id)` on delete cascade, `token_hash text not null`, `created_at timestamptz default now())` with RLS on and no policies. Then set a slug on the 9 existing rows using the same rule as `slugify` and `uniqueSlug`. Check: 9 rows have distinct non-empty slugs; an anon-key select on `vet_listing_edit_tokens` returns nothing.
- [ ] **Step 6: Commit** `lib/business.js`, `tests/business.test.js`, `package.json`, this plan.

### Task 2: Public business page, `/vets` links and sitemap

**Files:**
- Create: `pages/vets/[slug].js`, `pages/sitemap-businesses.xml.js`
- Modify: `pages/vets.js` (getServerSideProps and card links), `public/robots.txt` (add `Sitemap: https://www.hamropets.com/sitemap-businesses.xml`)

**Interfaces:**
- Consumes: `PUBLIC_COLUMNS`, `TIER_LIMITS`, `buildLocalBusinessJsonLd`.
- Produces: URL `/vets/<slug>`; sitemap at `/sitemap-businesses.xml` listing every approved business.

- [ ] **Step 1: `pages/vets.js`:** change the query to `.select(PUBLIC_COLUMNS)`. Each real card links to `/vets/${slug}` (fallback demo cards keep no link). This also stops owner name, phone and email being sent to every visitor.
- [ ] **Step 2: `pages/vets/[slug].js`:** `getServerSideProps` loads one row where `slug` matches and `status = 'approved'` with `PUBLIC_COLUMNS`; otherwise `{ notFound: true }`. Page shows logo, cover, gallery, about, hours, services list, products grid (verified and featured only), address, map link, Call and WhatsApp buttons (reuse the WhatsApp link formula from `pages/vets.js`), Verified badge for verified and featured. Own `<title>`, description, canonical `https://www.hamropets.com/vets/<slug>`, JSON-LD script from `buildLocalBusinessJsonLd`. Render slices lists to `TIER_LIMITS` for the row's tier. Match the existing bold black-border style.
- [ ] **Step 3: `pages/sitemap-businesses.xml.js`:** getServerSideProps writes XML with `res.setHeader('Content-Type','application/xml')` and returns `{ props: {} }`. One `<url>` per approved business.
- [ ] **Step 4: Verify** `npm run build` passes. Push the branch, then on the Vercel preview: `/vets` shows links; an approved slug returns 200 with the name and JSON-LD; a made-up slug returns 404; page HTML and `__NEXT_DATA__` contain no owner phone (check one real owner phone from the database); `/sitemap-businesses.xml` lists the 9 vets.
- [ ] **Step 5: Commit.**

### Task 3: Admin editing and tier control

**Files:**
- Modify: `pages/api/admin/update-vet-listing.js`, `pages/admin.js` (vet card block, around line 610)

**Interfaces:**
- Consumes: `normalizePhotos`, `normalizeServices`, `normalizeProducts`, `cleanText`.
- Produces: `POST /api/admin/update-vet-listing` accepts `{ id, status?, tier?, verified?, about?, hours?, services?, products?, photos?, cover_url?, logo_url? }`; each field is applied only if present and normalized with the listing's (new) tier.

- [ ] **Step 1:** In `update-vet-listing.js`, build the update object field by field (whitelist, as `update-listing.js` does). Require `id`; reject unknown `tier` values (allowed: basic, verified, featured); return 400 when nothing to update. Set `verified = true` automatically when tier becomes verified or featured.
- [ ] **Step 2:** In the admin vet card: add a tier dropdown that posts `{ id, tier }`, a "View page" link to `/vets/<slug>`, and read-only counts of services, products and photos. Keep Approve and Reject as they are.
- [ ] **Step 3: Verify** on the preview: change a test vet's tier and see `/vets` section move; an invalid tier returns 400; the route returns 401 without the admin cookie.
- [ ] **Step 4: Commit.**

### Task 4: Extended signup form

**Files:**
- Modify: `pages/list-business.js`, `pages/api/list-business.js`, `pages/api/upload.js` (add `'businesses'` to `ALLOWED_FOLDERS`)

**Interfaces:**
- Consumes: `slugify`, `uniqueSlug`, `normalize*`, `cleanText`, `escapeHtml`.
- Produces: new pending rows with `slug`, `about`, `hours`, `services`, `products`, `photos`, `logo_url`, `cover_url`.

- [ ] **Step 1:** Form gets a new step "Page content": hours, about, up to 10 services (name, optional price), up to 12 products (name, optional price, one photo), logo, cover and up to 8 gallery photos. Uploads go to `/api/upload` with folder `businesses` and the returned URL is stored. Show the tier limits next to the fields; extra rows beyond the chosen tier are allowed in the form but trimmed by the server.
- [ ] **Step 2:** In `pages/api/list-business.js`: fetch existing slugs, call `uniqueSlug(slugify(businessName, district), slugs)`, store the normalized lists using the submitted tier (new signups are stored as `basic` until the owner pays and you switch the tier: set `tier: 'basic'` and keep the requested tier in the admin email only). Escape every value in the admin email with `escapeHtml` (the current email inserts raw text).
- [ ] **Step 3: Verify** on the preview with a test submission containing `<script>` in the name and 5 services on basic: row is pending, slug set, services trimmed to 3, email shows escaped text, page 404s until approved. Delete the test row afterwards.
- [ ] **Step 4: Commit.**

### Task 5: Owner edit link

**Files:**
- Create: `pages/vets/edit/[token].js`, `pages/api/business-edit.js`, `pages/api/admin/send-edit-link.js`
- Modify: `pages/api/admin/update-vet-listing.js` (on status change to `approved` with an `owner_email`: send a link), `pages/admin.js` (button "Email edit link")

**Interfaces:**
- Consumes: `generateEditToken`, `hashToken`, `normalize*`, `cleanText`, `escapeHtml`, table `vet_listing_edit_tokens`.
- Produces: `issueEditLink(listingId: string): Promise<string>` exported from `lib/businessServer.js` (new file; service-role client; upserts the hash so any old link dies; returns the full `${NEXT_PUBLIC_SITE_URL}/vets/edit/${token}` url). `POST /api/business-edit` with `{ token, fields }`.

- [ ] **Step 1:** Create `lib/businessServer.js` with `issueEditLink` and `findListingByToken(token: string): Promise<object | null>` (looks up by `hashToken(token)`).
- [ ] **Step 2:** `pages/api/admin/send-edit-link.js` (`withAdmin`): body `{ id }`, issues a link and emails it to the listing's `owner_email` with Resend (escaped HTML, sender as in `pages/api/list-business.js`). Returns 400 when no owner email. Admin button calls it. This is how the 9 existing vets get links, one at a time, only when you click.
- [ ] **Step 3:** Approve flow: when status becomes `approved` and the listing has an owner email and no token yet, send the link automatically.
- [ ] **Step 4:** Edit page: `getServerSideProps` uses `findListingByToken`; no match returns `{ notFound: true }`. Form edits about, hours, phone, WhatsApp, address, map link, services, products, photos, logo, cover. Not editable by owner: name, slug, tier, status, verified. Page has `noindex` and `<meta name="referrer" content="no-referrer">`.
- [ ] **Step 5:** `POST /api/business-edit`: finds listing by token (404 if none), normalizes every field with the listing's tier, saves, emails you a short "page edited" notice. Edits go live instantly.
- [ ] **Step 6: Verify** on the preview: valid link loads and saves; random token gives 404; sending a second link makes the first return 404; response bodies never contain the token hash.
- [ ] **Step 7: Commit.**

### Task 6: Tier limits everywhere and Featured placement

**Files:**
- Modify: `pages/index.js` (small "Featured pet businesses" strip, up to 4 featured approved businesses, linking to their pages, placed near the existing sections), `pages/vets.js` (featured section stays on top)

**Interfaces:**
- Consumes: `PUBLIC_COLUMNS`, `TIER_LIMITS`.

- [ ] **Step 1:** Homepage `getServerSideProps` adds a query for featured approved businesses (explicit columns, limit 4). The strip renders nothing when the list is empty.
- [ ] **Step 2: Verify** `npm run build`. On the preview: set one test vet to featured, see it on the homepage and top of `/vets`; set it back. Homepage HTML has no owner fields.
- [ ] **Step 3: Commit, push, merge to `main` after all six tasks pass on the preview.** Then update `claude/` project doc with a short status note.
