# KSMA Membership System

React website + Cloudflare Worker backend (D1 database, R2 file storage) + a built-in admin **Console** at `/admin`.

* Public website: `/` (content editable from the Console)
* Members: `/login` → `/portal` (profile, photo, membership card with QR, payments, notices)
* Committees and administrators: `/login` → `/admin` (everything below)
* QR verification: `/verify?code=…` (random code, not the membership number)

## What the Console controls (no code changes needed)

| Section | Who | What |
|---|---|---|
| Dashboard, Approvals, Members | Meghala / District / State / Admin (own area only) | Search, filter, page through all members; approve, request correction (with note) or reject (reason required); edit details; upload photo; create logins / reset passwords; register members in person; export CSV |
| Payments | record: all committees; verify: District/State/Admin | Record cash/bank/UPI payments; verification activates the member, assigns the KSMA number, sets validity (+2 years) and a receipt number |
| Renewals due / Unconfirmed validity | all | Due list; renewals extend from the current expiry |
| Removals | request: Meghala→District→State | Temporary / permanent removal and restore, each with a reason and approval chain |
| Notices | all (public site only for State/Admin) | Publish, delete; audience public or members-only |
| Messages | State→District→Meghala | Select recipients, each level ticks “forwarded”; State sees tracking |
| Enquiries, Reports | all | Website enquiries inbox; CSV downloads |
| **Website content** | State/Admin | Edit contact details, payment instructions, About text, programmes, committee, gallery, etc. in 3 languages; upload images; restore originals |
| Fee & settings | State/Admin | Fee, validity years, renewal warning days, KSMA number prefix, open/close registration |
| Committee logins | State/Admin | Create Meghala/District/State logins, reset passwords, disable, link a person’s member + committee accounts |
| Districts & Meghalas | State/Admin | Add, rename, hide, merge spelling variants |
| Import roster | Admin | Upload the CSV in the browser, review, import in batches; bulk-set validity; held-back rows |
| Audit log | State/Admin | Every important action, who did it and when |

## First deployment (about 30–45 minutes)

1. Install Node.js 20+ and run `npm install`.
2. `npx wrangler login`
3. `npx wrangler d1 create ksma-members` → copy the `database_id` into `wrangler.toml`.
4. `npx wrangler r2 bucket create ksma-member-files`
5. Edit `wrangler.toml`: set `APP_ORIGIN` to your final https address.
6. `npm run db:migrate:remote` (creates tables and seeds districts/Meghalas).
7. `npx wrangler secret put BOOTSTRAP_TOKEN` (any long random string).
8. `npm run deploy`
9. Create the first administrator (once), replacing the values:
   `curl -X POST https://YOUR-SITE/api/setup/admin -H "content-type: application/json" -d '{"token":"<BOOTSTRAP_TOKEN>","mobile":"<admin phone>","password":"<16+ characters>","name":"KSMA Admin"}'`
10. Sign in at `/login`, open **Committee logins** and create the State, District and Meghala logins. Each gets a one-time temporary password and must change it on first sign-in.
11. **Import roster** (Admin): upload the CSV, review the numbers, import. Then decide the validity question below.
12. **Committee logins / Members → Create logins**: committees create member logins (single or bulk, downloadable list).
13. Remove the secret afterwards if you like: `npx wrangler secret delete BOOTSTRAP_TOKEN`.

**Plan:** password hashing needs real CPU time; use the Workers **Paid** plan (about $5/month). The free plan can fail with error 1102 on sign-in. Passwords use 100,000 PBKDF2 rounds, the maximum Cloudflare allows.

**Domain:** Cloudflare dashboard → Workers → your worker → Settings → Domains & Routes → add the custom domain.

## Decisions the client must make

1. **Validity of imported members.** The roster has no expiry dates, and 1,717 rows have blank status. Until decided they show “validity unconfirmed” (QR says so). When decided: Import roster → *Set validity*, or edit single members.
2. **Shared phones** (151 rows share 69 numbers): such members sign in with their **KSMA number**; the system does this automatically.
3. **Fee, validity years**: Fee & settings (currently ₹1,000, 2 years).
4. **Payment details** text shown to members: Website content → Organisation details → payment instructions (and UPI/bank details). Online payment (Razorpay) switches on by adding `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` secrets.
5. **Public committee phones/email** shown on the website: confirm they agreed, then edit in Website content.

## Not included (needs outside accounts or a decision)

* SMS/WhatsApp/email **delivery** (credentials are shared by committees by hand, copy or WhatsApp link) and phone OTP / self-service password recovery (the committee resets passwords).
* Razorpay is built and tested against a simulated Razorpay; test it in Razorpay test mode before live keys.
* The 189-page vendor PDF and the Wfolio photos are not bundled; add approved photos through the Media library.

## Development

* `npm run test` runs 32 end-to-end checks (including Razorpay verification, duplicate/simultaneous callbacks and the webhook, with Razorpay simulated) against the real Worker code with an in-memory SQLite stand-in for D1 (no Cloudflare needed).
* `npm run dev:ui` + `npm run dev` for local work (`npm run db:migrate:local` first). If you applied the old v1 migration locally, delete the `.wrangler` folder first.
* CLI import alternative: `node scripts/import-vendors.mjs "file.csv" --dry-run` then `--remote`.

## Backups and recovery

* **Database:** Cloudflare D1 keeps point-in-time history (Time Travel, last 30 days). Restore with `npx wrangler d1 time-travel restore ksma-members --timestamp=<ISO time>` (check `npx wrangler d1 time-travel info ksma-members` first).
* **Your own copy:** run `bash scripts/backup.sh` weekly and before any import or bulk change; it writes `backups/ksma-DATE.sql`. Keep these files private (they contain personal data). To restore one into an empty database: `npx wrangler d1 execute ksma-members --remote --file backups/ksma-DATE.sql`.
* **Member photos (R2):** R2 has no built-in versioning. Copy the bucket regularly with `rclone` (R2 supports the S3 API; create an R2 API token in the Cloudflare dashboard) or enable R2 object lifecycle/replication per Cloudflare's current options. Photos are small; a monthly copy is enough.
* **Drill:** before launch, restore one backup into a test database and open a few members to prove it works.

## Online payments (Razorpay) — before enabling
Each payment is confirmed directly with Razorpay (order, amount, currency, captured status; authorized payments are captured) and activated **exactly once**: duplicate or simultaneous requests return the stored receipt instead of activating twice.

1. Add secrets: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
2. In the Razorpay dashboard add a webhook to `https://YOUR-SITE/api/payments/razorpay/webhook` with events `payment.captured` and `order.paid`, using the same webhook secret. This activates members who paid but closed the browser before returning to the site.
3. Test in Razorpay **test mode** with a test card: membership activates, one receipt appears, repeating the callback changes nothing. Only then switch to live keys.
Payments that stay `pending` without a webhook can still be recorded by a committee manually.

## Known limits to explain to KSMA
* “Forwarded” ticks on Messages are the committee’s own confirmation; the system cannot see whether a WhatsApp group received or read it.
* Forgotten passwords are reset by a committee until OTP recovery is added.
* A Content-Security-Policy is set in `worker/index.js` (own scripts, Razorpay, Google Fonts, map embeds). If anything is blocked after you add a new external widget, add its host to the `CSP` list there.
