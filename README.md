# buyindubai.com.au

## Run it
    npm install
    npm run dev       # http://localhost:4321
    npm test          # logic tests (also run automatically before every build)
    npm run build     # outputs dist/

## Deploy
Cloudflare Pages, connected to this GitHub repo. Build command `npm run build`, output `dist`.
Branch `main` = LIVE. Any other branch gets its own preview URL.

## Environment variables (Cloudflare Pages > Settings > Variables and secrets)
| Name | What |
|---|---|
| PUBLIC_GA_ID | Google Analytics 4 measurement ID (G-...) |
| PUBLIC_CLARITY_ID | Microsoft Clarity project ID |
| BREVO_API_KEY | Brevo API key (secret) |
| BREVO_LIST_PLAYBOOK | Brevo list ID for Playbook sign-ups |
| BREVO_LIST_CHECK | Brevo list ID for 60-second check |
| NOTIFY_EMAIL | Where "ready to talk" alerts go |
| SENDER_EMAIL | A verified Brevo sender address |

D1 binding `DB` → database `buyindubai-leads`, added in the Cloudflare dashboard (Pages project > Settings > Bindings), not in a wrangler.toml. Create tables with `migrations/0001_init.sql`. Until it is bound, the forms still work: they skip the database and send straight to Brevo.

## Where things are
- `src/data/site.ts`: contact details, licences, figures (single source of truth)
- `src/pages/`: one file per page
- `functions/api/enquiry.js`: form endpoint (D1 first, then Brevo)
- `functions/api/blocked.js`: logs every reason a form stopped someone
- `functions/lib/enquiry.js`: validation + WhatsApp fallback, tested in `tests/`

## Did this lead arrive?
    npx wrangler d1 execute buyindubai-leads --remote --command "SELECT * FROM lead_log ORDER BY id DESC LIMIT 20"
Rows with webhook_status not 201/204 reached the database but not Brevo.
