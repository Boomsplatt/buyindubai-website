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
  const type = input.type === 'playbook' ? 'playbook' : 'check';
  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const phone = cleanPhone(input.phone);
  if (name.length < 2) errors.name = 'Please add your first name.';
  if (name.length > 80) errors.name = 'That name looks too long.';
  if (!EMAIL_RE.test(email)) errors.email = 'Please check your email address, it looks incomplete.';
  if (phone && phone.replace(/\D/g, '').length < 8) errors.phone = 'That number looks short. Include the country code, e.g. +61.';
  if (input.consent !== true && input.consent !== 'on' && input.consent !== 'true') errors.consent = 'Please tick the box so I can send you the Playbook.';
  const answers = {};
  if (type === 'check') {
    for (const { key, options } of QUESTIONS) {
      const v = input.answers?.[key];
      if (!options.includes(v)) errors[key] = 'Please pick one option.';
      else answers[key] = v;
    }
  }
  const stage = type === 'check' ? (STAGES[answers.next] || 'exploring') : 'browsing';
  return { ok: Object.keys(errors).length === 0, errors, value: { type, name, email, phone, answers, stage } };
}

export function whatsappText(value) {
  const lines = [`G'day Craig, it's ${value.name || 'me'} from buyindubai.com.au.`];
  if (value.type === 'playbook') lines.push('Could you send me The Dubai Playbook?');
  for (const { key, q } of QUESTIONS) if (value.answers?.[key]) lines.push(`${q} ${value.answers[key]}`);
  if (value.email) lines.push(`Email: ${value.email}`);
  return lines.join('\n');
}

export function whatsappLink(number, value) {
  return `https://wa.me/${number}?text=${encodeURIComponent(whatsappText(value))}`;
}
