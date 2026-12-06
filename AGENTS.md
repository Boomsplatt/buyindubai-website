# Traps and lessons

Add one entry per trap: date, what happened, what it cost, the fix.

- 2026-12-06: `.btn { display:inline-flex }` overrode the HTML `hidden` attribute, so Back/Submit showed on
  step 1 of the check. Fix: global `[hidden]{display:none!important}`. Cost: caught in mobile testing.
- 2026-12-06: Hostinger's login sits behind Cloudflare bot checks that block automated browsers. Don't try
  to automate Hostinger; Craig does any Hostinger steps himself.
