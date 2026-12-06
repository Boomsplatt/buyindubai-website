# Traps and lessons

Add one entry per trap: date, what happened, what it cost, the fix.

- 2026-12-06: `.btn { display:inline-flex }` overrode the HTML `hidden` attribute, so Back/Submit showed on
  step 1 of the check. Fix: global `[hidden]{display:none!important}`. Cost: caught in mobile testing.
- 2026-12-06: Hostinger's login sits behind Cloudflare bot checks that block automated browsers. Don't try
  to automate Hostinger; Craig does any Hostinger steps himself.
- 2026-12-06: A wrangler.toml with a placeholder D1 id (REPLACE_WITH_D1_ID) made the first Cloudflare Pages deploy fail
  (Error 8000022) after assets uploaded. Fix: no wrangler.toml; bindings are set in the Pages dashboard. Cost: one failed deploy.

## 2026-12-06: D1 console takes SQL, not a file name
Pasting `migrations/0001_init.sql` into the Cloudflare D1 console gives "near migrations: syntax error". The console
runs one statement per Execute, so paste each CREATE TABLE as one line. Cost: one confused round trip with Craig.
New Pages variables and bindings only apply to deploys made after they are saved: redeploy after any change.
