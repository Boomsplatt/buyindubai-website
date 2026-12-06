// Shared submit: validate, log every block reason, fire a GA event BEFORE the request,
// and open WhatsApp pre-filled if the request fails, so there is never a dead end.
import { whatsappLink } from '../../functions/lib/enquiry.js';
const WA = '971586494488';
declare global { interface Window { gtag?: (...a: unknown[]) => void } }

function utm() {
  const p = new URLSearchParams(location.search);
  const saved = JSON.parse(sessionStorage.getItem('utm') || '{}');
  const fresh = { source: p.get('utm_source'), medium: p.get('utm_medium'), campaign: p.get('utm_campaign') };
  if (fresh.source) sessionStorage.setItem('utm', JSON.stringify(fresh));
  return fresh.source ? fresh : saved;
}
utm();

export async function submitEnquiry(form: HTMLFormElement, input: any, validate: (i: any) => any) {
  form.querySelectorAll<HTMLElement>('[data-err]').forEach((e) => (e.textContent = ''));
  const { ok, errors, value } = validate(input);
  if (!ok) {
    for (const [k, msg] of Object.entries(errors)) {
      const el = form.querySelector<HTMLElement>(`[data-err="${k}"]`);
      if (el) el.textContent = String(msg);
    }
    navigator.sendBeacon?.('/api/blocked', new Blob([JSON.stringify({ reasons: Object.keys(errors), page: location.pathname })], { type: 'application/json' }));
    return;
  }
  const btn = form.querySelector<HTMLButtonElement>('[type=submit]');
  if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
  window.gtag?.('event', 'form_attempt', { form_type: value.type });
  const thanks = value.type === 'playbook' ? '/thank-you-playbook' : value.type === 'call' ? '/thank-you-booking' : value.stage === 'ready' ? '/thank-you-call' : '/thank-you-check';
  try {
    const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...input, utm: utm(), landing: location.pathname }) });
    if (res.status === 422) {
      const data = await res.json();
      for (const [k, msg] of Object.entries(data.errors || {})) { const el = form.querySelector<HTMLElement>(`[data-err="${k}"]`); if (el) el.textContent = String(msg); }
      if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
      return;
    }
    if (!res.ok) throw new Error(String(res.status));
    location.href = thanks;
  } catch {
    window.gtag?.('event', 'form_fallback_whatsapp', { form_type: value.type });
    const err = form.querySelector<HTMLElement>('[data-err="form"]');
    if (err) err.innerHTML = `Sorry, that didn't go through. <a href="${whatsappLink(WA, value)}">Tap here to send it to me on WhatsApp instead.</a>`;
    window.open(whatsappLink(WA, value), '_blank');
    if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
  }
}
