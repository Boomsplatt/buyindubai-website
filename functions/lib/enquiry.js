// Pure logic for enquiries: validation, labels and the WhatsApp fallback message.
// Shared by the browser form and the /api/enquiry endpoint. Tested in tests/enquiry.test.js.

export const QUESTIONS = [
  { key: 'drawn', q: "What's drawing you to Dubai?", options: ['Lifestyle and family', 'Business or career', 'Property investment', 'Retirement', 'Just curious'] },
  { key: 'moving', q: 'Are you thinking of moving?', options: ['Yes, permanently', 'Part of the year', 'Investment only', 'Still exploring'] },
  { key: 'when', q: 'When?', options: ['Within 3 months', '3–6 months', '6–12 months', 'Later or not sure'] },
  { key: 'budget', q: 'Rough property budget?', options: ['Under A$500k', 'A$500k–1M', 'A$1–2M', 'A$2M+ (Golden Visa territory)', 'Renting first', 'Not sure'] },
  { key: 'help', q: 'What would help most?', options: ['Finding the right property', 'Where to live', 'Golden Visa and moving over', 'Setting up a business', 'What it all really costs'] },
  { key: 'next', q: 'What would you like next?', options: ['Just send me the Playbook', 'Send me info that fits my answers', "I'd like to talk to Craig"] },
];

export const STAGES = { 'Just send me the Playbook': 'browsing', 'Send me info that fits my answers': 'exploring', "I'd like to talk to Craig": 'ready' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanPhone(raw) {
  if (!raw) return '';
  const digits = String(raw).replace(/[^\d+]/g, '');
  return digits;
}

// Returns { ok, errors: {field: message}, value } — every reason is specific.
export function validate(input) {
  const errors = {};
  const type = input.type === 'playbook' ? 'playbook' : input.type === 'call' ? 'call' : 'check';
  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const phone = cleanPhone(input.phone);
  if (name.length < 2) errors.name = 'Please add your first name.';
  if (name.length > 80) errors.name = 'That name looks too long.';
  if (!EMAIL_RE.test(email)) errors.email = 'Please check your email address, it looks incomplete.';
  if (phone && phone.replace(/\D/g, '').length < 8) errors.phone = 'That number looks short. Include the country code, e.g. +61.';
  if (type !== 'call' && input.consent !== true && input.consent !== 'on' && input.consent !== 'true') errors.consent = 'Please tick the box so I can send you the Playbook.';
  const answers = {};
  if (type === 'check') {
    for (const { key, options } of QUESTIONS) {
      const v = input.answers?.[key];
      if (!options.includes(v)) errors[key] = 'Please pick one option.';
      else answers[key] = v;
    }
  }
  if (type === 'call') {
    if (!phone) errors.phone = 'Please add a phone or WhatsApp number so I can call you.';
    const city = String(input.city || '').trim();
    if (city.length < 2) errors.city = "Please tell me which city you're in, so I get the time zone right.";
    else answers.city = city.slice(0, 80);
    for (const n of [1, 2]) {
      const day = String(input[`day${n}`] || '').trim();
      const time = String(input[`time${n}`] || '').trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) errors[`day${n}`] = 'Please pick a day.';
      if (!/^\d{2}:\d{2}$/.test(time)) errors[`time${n}`] = 'Please pick a time.';
      if (!errors[`day${n}`] && !errors[`time${n}`]) answers[`option${n}`] = prettySlot(day, time);
    }
    const note = String(input.note || '').trim();
    if (note) answers.topic = note.slice(0, 500);
  }
  const stage = type === 'call' ? 'ready' : type === 'check' ? (STAGES[answers.next] || 'exploring') : 'browsing';
  return { ok: Object.keys(errors).length === 0, errors, value: { type, name, email, phone, answers, stage } };
}

export function whatsappText(value) {
  const lines = [`G'day Craig, it's ${value.name || 'me'} from buyindubai.com.au.`];
  if (value.type === 'playbook') lines.push('Could you send me The Dubai Playbook?');
  if (value.type === 'call') {
    lines.push("I'd like to book a call.");
    if (value.answers?.city) lines.push(`I'm in ${value.answers.city}.`);
    for (const k of ['option1', 'option2']) if (value.answers?.[k]) lines.push(`Option: ${value.answers[k]}`);
    if (value.answers?.topic) lines.push(`About: ${value.answers.topic}`);
  }
  for (const { key, q } of QUESTIONS) if (value.answers?.[key]) lines.push(`${q} ${value.answers[key]}`);
  if (value.email) lines.push(`Email: ${value.email}`);
  return lines.join('\n');
}

export function whatsappLink(number, value) {
  return `https://wa.me/${number}?text=${encodeURIComponent(whatsappText(value))}`;
}

export const PLAYBOOK_PATH = '/downloads/The-Dubai-Playbook-2027.pdf';

const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Who gets the Playbook email: every Playbook sign-up, plus anyone in the check who picked "Just send me the Playbook".
export function wantsPlaybook(value) {
  return value.type === 'playbook' || value.answers?.next === 'Just send me the Playbook';
}

// The Playbook delivery email, sent by the website through Brevo (no Brevo automation needed).
export function playbookEmail(name, origin) {
  const link = `${origin}${PLAYBOOK_PATH}`;
  const first = escHtml(String(name || '').split(' ')[0] || 'there');
  return {
    subject: 'Your Dubai Playbook 2027',
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1d2330;max-width:560px">
<p>G'day ${first},</p>
<p>Thanks for requesting <b>The Dubai Playbook 2027</b>. It's my no-nonsense guide for Australians looking at Dubai: the real numbers, the right areas and the traps to avoid.</p>
<p style="margin:28px 0"><a href="${link}" style="background:#d4a64a;color:#13263f;font-weight:bold;text-decoration:none;padding:14px 26px;border-radius:999px;display:inline-block">Download the Playbook (PDF)</a></p>
<p>If you have a question as you read it, just reply to this email or WhatsApp me. No obligation. Just an honest conversation.</p>
<p>Cheers,<br>Craig 'Rosie' Rosevear<br>Buy In Dubai</p>
<p style="font-size:13px;color:#5b6474">If the button doesn't work, copy this link: ${link}</p>
</div>`,
  };
}

// Contact details for emails. Keep in step with src/data/site.ts (a test checks they match).
export const CONTACT = { phoneAU: '0425 342 182', phoneUAE: '+971 58 649 4488', whatsapp: '971586494488', email: 'craig@buyindubai.com.au' };

// "2026-12-08", "18:30" -> "Tue 8 Dec, 6:30 pm"
export function prettySlot(day, time) {
  const d = new Date(`${day}T00:00:00Z`);
  const date = isNaN(d) ? day : d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(/,/g, '');
  const [h, m] = time.split(':').map(Number);
  const t = Number.isFinite(h) ? `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` : time;
  return `${date}, ${t}`;
}

// Confirmation to the person who asked for a call.
export function callConfirmEmail(value) {
  const first = escHtml(String(value.name || '').split(' ')[0] || 'there');
  const city = escHtml(value.answers?.city || '');
  const o1 = escHtml(value.answers?.option1 || '');
  const o2 = escHtml(value.answers?.option2 || '');
  return {
    subject: 'Your call with Craig: request received',
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1d2330;max-width:560px">
<p>G'day ${first},</p>
<p>Thanks for asking for a call. Here's what you sent me:</p>
<table style="border-collapse:collapse;margin:8px 0 20px;font-size:16px">
<tr><td style="padding:6px 16px 6px 0;color:#5b6474">Option 1</td><td style="padding:6px 0"><b>${o1}</b></td></tr>
<tr><td style="padding:6px 16px 6px 0;color:#5b6474">Option 2</td><td style="padding:6px 0"><b>${o2}</b></td></tr>
<tr><td style="padding:6px 16px 6px 0;color:#5b6474">Your city</td><td style="padding:6px 0"><b>${city}</b> (times are your local time)</td></tr>
</table>
<p>I'll confirm one of those times within a day, by email or WhatsApp. If neither works for me, I'll suggest another.</p>
<p>Need to change something? Just reply to this email, or message me on <a href="https://wa.me/${CONTACT.whatsapp}" style="color:#b8892f">WhatsApp</a>.</p>
<p>Cheers,<br>Craig 'Rosie' Rosevear<br>Buy In Dubai</p>
<p style="font-size:13px;color:#5b6474">AU ${CONTACT.phoneAU} · UAE ${CONTACT.phoneUAE} · ${CONTACT.email}</p>
</div>`,
  };
}
