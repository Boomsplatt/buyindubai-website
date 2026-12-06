// POST /api/enquiry — Cloudflare Pages Function.
// Order matters: 1) validate, 2) write to D1, 3) send to Brevo, 4) record Brevo's answer on the same row.
// Env vars (Cloudflare Pages > Settings > Variables): BREVO_API_KEY (secret), BREVO_LIST_PLAYBOOK,
// BREVO_LIST_CHECK, NOTIFY_EMAIL, SENDER_EMAIL. D1 binding: DB.
import { validate, wantsPlaybook, playbookEmail, callConfirmEmail } from '../lib/enquiry.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  let input;
  try { input = await request.json(); } catch { return json({ ok: false, errors: { form: 'Bad request' } }, 400); }
  if (input.website) return json({ ok: true }); // honeypot: bots fill hidden fields

  const { ok, errors, value } = validate(input);
  if (!ok) return json({ ok: false, errors }, 422);

  const now = new Date().toISOString();
  const utm = input.utm || {};
  let rowId = null;
  if (env.DB) {
    const r = await env.DB.prepare(
      `INSERT INTO lead_log (type, stage, name, email, phone, source, medium, campaign, landing, created_at, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(value.type, value.stage, value.name, value.email, value.phone, utm.source || null, utm.medium || null,
      utm.campaign || null, input.landing || null, now, JSON.stringify(value)).run();
    rowId = r.meta?.last_row_id ?? null;
  }

  let status = 0;
  let notify = 0;
  let playbook = 0;
  let confirm = 0;
  if (env.BREVO_API_KEY) {
    const listId = value.type === 'playbook' ? env.BREVO_LIST_PLAYBOOK : value.type === 'call' ? (env.BREVO_LIST_CALL || env.BREVO_LIST_CHECK) : env.BREVO_LIST_CHECK;
    const lists = [Number(listId)].filter(Boolean);
    const attributes = { FIRSTNAME: value.name, STAGE: value.stage, ...Object.fromEntries(Object.entries(value.answers).map(([k, v]) => [`CHECK_${k.toUpperCase()}`, v])) };
    if (value.phone) attributes.WHATSAPP = value.phone;
    try {
      const addContact = (attrs) => fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ email: value.email, attributes: attrs, listIds: lists, updateEnabled: true }),
      });
      let res = await addContact(attributes);
      // Brevo rejects a phone number that another contact already has. Keep the lead: retry without it
      // (the number is still in D1 and in Craig's alert email).
      if (res.status === 400 && attributes.WHATSAPP) {
        const { WHATSAPP, ...rest } = attributes;
        res = await addContact(rest);
      }
      status = res.status;
      if (value.stage === 'ready' && env.NOTIFY_EMAIL && env.SENDER_EMAIL) {
        const lines = Object.entries(value.answers).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>');
        const n = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
          body: JSON.stringify({
            sender: { email: env.SENDER_EMAIL, name: 'Buy In Dubai website' },
            to: [{ email: env.NOTIFY_EMAIL }],
            replyTo: { email: value.email, name: value.name },
            subject: value.type === 'call' ? `Call request: ${value.name} (${value.answers.city})` : `Ready to talk: ${value.name}`,
            htmlContent: `<p><b>${esc(value.name)}</b> wants to talk.<br>${esc(value.email)}<br>${esc(value.phone)}</p><p>${lines}</p>`,
          }),
        });
        notify = n.status;
      }
      if (wantsPlaybook(value) && env.SENDER_EMAIL) {
        const mail = playbookEmail(value.name, new URL(request.url).origin);
        const p = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
          body: JSON.stringify({
            sender: { email: env.SENDER_EMAIL, name: "Craig 'Rosie' Rosevear" },
            to: [{ email: value.email, name: value.name }],
            replyTo: { email: env.NOTIFY_EMAIL || env.SENDER_EMAIL },
            subject: mail.subject,
            htmlContent: mail.html,
            tags: ['playbook'],
          }),
        });
        playbook = p.status;
      }
      if (value.type === 'call' && env.SENDER_EMAIL) {
        const mail = callConfirmEmail(value);
        const c = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
          body: JSON.stringify({
            sender: { email: env.SENDER_EMAIL, name: "Craig 'Rosie' Rosevear" },
            to: [{ email: value.email, name: value.name }],
            replyTo: { email: env.NOTIFY_EMAIL || env.SENDER_EMAIL },
            subject: mail.subject,
            htmlContent: mail.html,
            tags: ['call-confirm'],
          }),
        });
        confirm = c.status;
      }
    } catch { status = 599; }
  }

  if (env.DB && rowId) {
    await env.DB.prepare('UPDATE lead_log SET webhook_status = ?, webhook_at = ? WHERE id = ?').bind(status, new Date().toISOString(), rowId).run();
  }
  // Brevo 201 = created, 204 = updated. Anything else: the lead is still safe in D1.
  // brevo/notify are HTTP status codes only (0 = not configured), so a test can see where it stopped.
  return json({ ok: true, stage: value.stage, delivered: status === 201 || status === 204, brevo: status, notify, playbook, confirm, saved: Boolean(rowId) });
}
