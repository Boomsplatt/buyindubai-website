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

test('call request needs phone, city and two day/time options; no consent box', () => {
  const bad = validate({ type: 'call', name: 'Jo', email: 'jo@example.com' });
  assert.deepEqual(Object.keys(bad.errors).sort(), ['city', 'day1', 'day2', 'phone', 'time1', 'time2']);
  const good = validate({ type: 'call', name: 'Jo', email: 'jo@example.com', phone: '+61 400 000 000', city: 'Perth', day1: '2026-12-10', time1: '18:30', day2: '2026-12-11', time2: '09:00' });
  assert.equal(good.ok, true);
  assert.equal(good.value.stage, 'ready');
  assert.equal(good.value.answers.city, 'Perth');
  assert.equal(good.value.answers.option1, 'Thu 10 Dec, 6:30 pm');
});

import { readFileSync } from 'node:fs';
import { prettySlot, callConfirmEmail, CONTACT } from '../functions/lib/enquiry.js';

test('slot reads like a person wrote it', () => {
  assert.equal(prettySlot('2026-12-08', '18:30'), 'Tue 8 Dec, 6:30 pm');
  assert.equal(prettySlot('2026-12-09', '00:15'), 'Wed 9 Dec, 12:15 am');
});

test('call confirmation repeats both times and the city, escaped', () => {
  const m = callConfirmEmail({ name: 'Jo', answers: { city: '<Perth>', option1: 'Tue 8 Dec, 6:30 pm', option2: 'Wed 9 Dec, 9:00 am' } });
  assert.match(m.html, /Tue 8 Dec, 6:30 pm/);
  assert.match(m.html, /Wed 9 Dec, 9:00 am/);
  assert.ok(m.html.includes('&lt;Perth&gt;'));
});

test('email contact details match src/data/site.ts', () => {
  const site = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
  for (const v of Object.values(CONTACT)) assert.ok(site.includes(`'${v}'`), v);
});
