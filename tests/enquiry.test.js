import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, whatsappText, QUESTIONS } from '../functions/lib/enquiry.js';

const fullAnswers = Object.fromEntries(QUESTIONS.map((q) => [q.key, q.options[0]]));

test('valid playbook signup passes', () => {
  const r = validate({ type: 'playbook', name: 'Sam', email: 'Sam@Example.com', consent: true });
  assert.equal(r.ok, true);
  assert.equal(r.value.email, 'sam@example.com');
  assert.equal(r.value.stage, 'browsing');
});

test('every failure reason is reported, not just the first', () => {
  const r = validate({ type: 'playbook', name: '', email: 'nope', phone: '12', consent: false });
  assert.deepEqual(Object.keys(r.errors).sort(), ['consent', 'email', 'name', 'phone']);
});

test('check needs every answer and maps the stage', () => {
  const r = validate({ type: 'check', name: 'Jo', email: 'jo@example.com', consent: 'on', answers: { ...fullAnswers, next: "I'd like to talk to Craig" } });
  assert.equal(r.ok, true);
  assert.equal(r.value.stage, 'ready');
  const bad = validate({ type: 'check', name: 'Jo', email: 'jo@example.com', consent: true, answers: { drawn: 'Hacked' } });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.drawn && bad.errors.budget);
});

test('WhatsApp fallback carries the whole enquiry', () => {
  const r = validate({ type: 'check', name: 'Jo', email: 'jo@example.com', consent: true, answers: fullAnswers });
  const t = whatsappText(r.value);
  assert.match(t, /Jo/);
  assert.match(t, /jo@example.com/);
  assert.match(t, /Rough property budget\? Under A\$500k/);
});

import { wantsPlaybook, playbookEmail } from '../functions/lib/enquiry.js';

test('Playbook email goes to sign-ups and to check answers that ask for it', () => {
  assert.equal(wantsPlaybook({ type: 'playbook', answers: {} }), true);
  assert.equal(wantsPlaybook({ type: 'check', answers: { next: 'Just send me the Playbook' } }), true);
  assert.equal(wantsPlaybook({ type: 'check', answers: { next: "I'd like to talk to Craig" } }), false);
});

test('Playbook email links to the PDF and escapes the name', () => {
  const m = playbookEmail('<b>Sam</b> Smith', 'https://buyindubai.com.au');
  assert.match(m.html, /https:\/\/buyindubai\.com\.au\/downloads\/The-Dubai-Playbook-2027\.pdf/);
  assert.ok(!m.html.includes('<b>Sam</b>'));
});
