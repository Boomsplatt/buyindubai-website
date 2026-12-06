# Buy In Dubai website: standing instructions

Read this at the start of every session. Owner: Craig 'Rosie' Rosevear (Dubai time, UTC+4).

## What this is
Static Astro site for buyindubai.com.au, hosted on Cloudflare Pages, with Pages Functions for forms
and a D1 database as the permanent record of every enquiry. Brevo = email + CRM. Built from Chad's brief.

## Hard rules
1. **A push to `main` publishes to the live site.** Work on `staging` or a branch. Merge to `main` only
   when Craig has approved the preview in writing.
2. Never deploy a failed build. `npm run build` runs the tests first (`prebuild`).
3. Never commit passwords, API keys or tokens. They live in Cloudflare Pages environment variables only.
4. One source of truth per fact: contact details, licences and market figures live in `src/data/site.ts`.
5. Check every change at 375px wide (phone) before calling it finished.
6. All stored times are UTC, ISO 8601. Say "Dubai time" when talking to Craig.
7. Write every trap you hit into AGENTS.md, with the date and what it cost.
8. Every enquiry is written to D1 BEFORE Brevo is called; Brevo's status is stored on the same row.
9. Never invent claims about Craig's business. Facts come from Craig.

## Voice (from Craig's tone guide)
Educational feature stories, presented by an experienced Aussie living in Dubai. Plain English, no jargon,
no hype, no sales pressure. Name: "Craig"; full name "Craig 'Rosie' Rosevear". Personal sections are
"Craig's Take". Purpose: Inform. Educate. Inspire. Connect. Promise: Straight Answers. International
Experience. Local Dubai Knowledge. Invitation: No obligation. Just an honest conversation.
Service pages follow: The Hook, Explore the Opportunities, The Aussie Perspective, Craig's Take, Let's Talk.

## Figures
Market figures must be sourced and dated (see comments in `src/data/site.ts`). Refresh yields quarterly
(Cotality for Australia, Property Monitor via Engel & Völkers for Dubai).
