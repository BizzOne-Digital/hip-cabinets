# HIP Cabinet Painting: Website & Admin

A Next.js 15 (App Router) website with a MongoDB-backed admin dashboard. Built for deployment on Vercel with MongoDB Atlas.

- **Public site (8 pages):** Home, About Us, Services, Get a Quote, Contact, Our Work, Service Areas, Booking (+ Privacy, Terms).
- **Admin (`/admin`):** dashboard, quotes, bookings, messages, homepage, pages, services, gallery, process, testimonials, service areas, FAQs, media library, SEO, settings, password change.
- **Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, Mongoose 8, Zod, React Hook Form, Framer Motion, Lucide, Nodemailer, Sonner.

---

## 1. Local setup

```bash
npm install
cp .env.example .env.local     # fill in the values (see below)
npm run seed                   # creates initial content + first admin (safe to re-run)
npm run dev                    # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` / `npm run typecheck` | Quality checks |
| `npm run seed` | Inserts missing initial content and indexes. **Never overwrites admin edits.** |
| `npm run create-admin -- --email you@example.com` | Creates an admin or resets a password (prompts for password, hidden input) |

The site also renders with built-in default content when `MONGODB_URI` is missing, but forms and the admin require the database.

## 2. Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `SESSION_SECRET` | Yes | Long random string: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `APP_URL` | Yes | Production URL, no trailing slash. Used for canonical URLs, sitemap and email links |
| `ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD` | First run | Used by `npm run seed` to create the first admin. Password: 12+ characters with letters and numbers. **Remove the password from the environment after the first login.** |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL` | Optional | Leave blank to disable email. Submissions are always saved first |
| `NOTIFICATION_EMAIL` | Optional | Where new-lead alerts go (falls back to `ADMIN_EMAIL`) |

No secret is ever sent to the browser. There is no hard-coded username or password anywhere in the code.

## 3. MongoDB Atlas

1. Create a cluster (M0 free tier is fine to start) in a region close to Vercel (e.g. AWS us-east-1).
2. **Database Access** → add a database user with *readWrite* on the app database only.
3. **Network Access** → allow `0.0.0.0/0` (required for Vercel's dynamic IPs), protected by the strong user password.
4. Copy the connection string into `MONGODB_URI` and include a database name, e.g. `.../hip-cabinet-painting?retryWrites=true&w=majority`.
5. Run `npm run seed` once against the production database (from your machine with the production `MONGODB_URI` in `.env.local`).

## 4. SMTP (email notifications)

Any SMTP provider works (Google Workspace, Microsoft 365, Zoho, Postmark, SendGrid, Mailgun).
- Google Workspace: `smtp.gmail.com`, port `587`, user = mailbox, pass = an **App Password**.
- Set `FROM_EMAIL` to an address on the business domain and add the provider's SPF/DKIM records so emails do not land in spam.

Emails sent: new quote (business + customer), new booking (business + customer "pending" confirmation), booking confirmed / rescheduled / cancelled (customer, from the admin), new contact message (business). If SMTP is missing or fails, the request is still saved and the failure is shown on the admin dashboard.

## 5. Deploy to Vercel

1. Push the project to a private Git repository and import it in Vercel (framework: Next.js, defaults are fine).
2. Add all environment variables under **Settings → Environment Variables** (Production).
3. Deploy, then sign in at `https://YOUR-DOMAIN/admin/login`.

## 6. Custom domain

**Do not change the client's GoDaddy DNS without explicit approval.** When approved:
1. In Vercel → **Settings → Domains**, add the confirmed domain (`www.` and apex).
2. In GoDaddy DNS: apex `A` record → `76.76.21.21`; `www` `CNAME` → `cname.vercel-dns.com` (use the exact values Vercel shows).
3. Update `APP_URL` to the final domain and redeploy so canonical URLs and the sitemap are correct.
4. Submit `https://DOMAIN/sitemap.xml` in Google Search Console.

## 7. Image uploads

- Admin uploads are validated (JPEG/PNG/WebP/GIF, 8MB max, real file-signature check) and stored as binary in MongoDB (`StoredUpload`), so they survive every redeploy. Nothing is written to disk.
- Served from `/api/uploads/{folder}/{filename}` with immutable caching, ETag and `nosniff`.
- **Vercel's request body limit is 4.5MB.** Files over 4MB are uploaded automatically in 3MB authenticated chunks (`/api/upload/chunk`) and assembled server-side. Tested locally with a 5MB file. **Re-test one 5–8MB upload after the first production deploy.**
- Replacing or removing an image deletes the old file only after the new content is saved and only if nothing else uses it. Unsaved uploads are discarded when you cancel.
- Content documents only store the URL string; no base64 is stored in content.
- Built-in images live in `public/images/*` (optimised WebP). If you overwrite one with the same filename, redeploy (Vercel) or delete `.next/cache/images` (local) so the resized copies refresh.

## 8. Caching

Public pages are statically generated and revalidated hourly. Every successful admin change calls `revalidateTag` for the affected content plus `revalidatePath('/', 'layout')`, so edits appear on the live site immediately without a redeploy. Admin pages, sessions and customer submissions are always dynamic and never cached publicly.

## 9. Security summary

bcrypt password hashing (cost 12) · random session tokens stored hashed in MongoDB · HttpOnly, SameSite=Lax, Secure (production) cookie, 12-hour expiry · login rate limiting by IP and email · Origin checks on every state-changing request (CSRF) · server-side auth on every admin page and API route (middleware is only a convenience redirect) · Zod validation on client and server · honeypot + minimum fill time + rate limiting + idempotency keys on public forms · audit log of admin actions · no internal errors or database IDs exposed to customers.

## 10. Testing completed

Verified locally against a real MongoDB instance (production build):
- All public routes return 200; unknown routes 404; `/admin` redirects when signed out.
- 34 automated API checks passed: quote, contact and booking submissions; duplicate prevention; validation errors; past/out-of-hours booking rejection; cross-origin blocking; login/logout; wrong password; unauthorised API access; status updates; booking confirmation flow; upload, ETag 304, fake-signature, bad-folder, oversized and path-traversal rejection; 5MB chunked upload; gallery CRUD; image replacement cleanup; cache invalidation reflected on public pages; homepage/settings edits; weak password rejection.
- No horizontal overflow and no console errors on all 9 pages at 390px, 768px and 1440px.
- Seed is idempotent (second run creates nothing and never changes passwords).

**Still to do after deployment:** SMTP delivery with real credentials, a 5–8MB upload on Vercel, image persistence after a redeploy, and Lighthouse on the production URL. Measure these; do not assume them.

## 11. Items requiring client confirmation before launch

1. **Phone and email:** brochure shows 249-481-3400 / contact@hipcabinetpainting.ca; onboarding form shows 705-220-1967 / a Gmail address. The site uses the brochure details (editable in Settings).
2. **Domain:** brochure says hipcabinetpainting.ca; onboarding lists existing hipcabinets.ca. Confirm which is primary and set `APP_URL`.
3. **Original logo:** upload `HIP_Master_Logo` (transparent) in **Settings → Branding**, or place it at `public/images/branding/HIP_Master_Logo.webp` before running the seed. Until then a neutral "HIP" badge placeholder is shown.
4. **Gallery:** no client project photos were supplied. The gallery shows an honest "being updated" message until real projects are added. Do not add stock images as client work.
5. **Homepage before/after:** the current oak-to-white pair is a supplied design image, not a documented client project, so it stays labelled "Illustrative comparison". Replace with a genuine client pair, then untick "illustrative" in Homepage settings.
6. **Owner photo:** no photo of Anthony supplied. The About page uses a neutral placeholder (no stock person). Add a real portrait when available.
7. **Service areas:** only "Simcoe County" is published. Barrie, Orillia, Innisfil, Midland, Collingwood, Wasaga Beach and Bradford are seeded **unpublished**. Confirm each and write a unique description before publishing.
8. **Services:** confirm all six services (especially *Hardware Removal & Reinstallation*, *Colour Updates*, *On-Site Spraying* as separate offerings).
9. **Warranty terms:** 7-year workmanship warranty is shown; conditions are referred to "your quote". Provide written terms.
10. **Booking hours:** defaults are Mon–Fri 9:00–5:00 (appointment requests only). Adjust in Settings.
11. **Privacy Policy & Terms:** draft text, marked for review. Have them reviewed before launch.
12. **Testimonials:** only the supplied review from Lauren & Matt M. is included; star rating is hidden because no rating was supplied.
13. **Website imagery:** the 23 images in `public/images` come from the supplied set (`design-assets/HIP-Cabinet-Painting-All-23-Images.zip`, kept outside `public` so it is not served). They are design/supporting imagery only and are never presented as completed client projects.
