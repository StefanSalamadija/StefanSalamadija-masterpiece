import { describe, expect, test } from 'vitest';
import { buildPayload, validate } from '../../src/scripts/forms';

describe('validate', () => {
  test('flags a blank name, a bad e-mail and missing consent on the membership form', () => {
    expect(validate({ name: ' ', email: 'a@b', consent: '' }, 'join')).toEqual(['name', 'email', 'consent']);
  });
  test('requires a message on the contact form', () => {
    expect(validate({ name: 'A', email: 'a@b.me', consent: 'on', message: '  ' }, 'contact')).toEqual(['message']);
  });
  test('accepts a complete membership form without a message', () => {
    expect(validate({ name: 'Ana', email: 'ana@example.me', consent: 'on' }, 'join')).toEqual([]);
  });
});

describe('buildPayload', () => {
  test('addresses the membership application to the association', () => {
    const p = buildPayload({ name: 'Ana', email: 'ana@example.me' }, 'join', 'K', 'en');
    expect(p.subject).toBe('Nova pristupnica — Ana');
    expect(p.access_key).toBe('K');
    expect(p.from_name).toBe('captainsmontenegro.me');
    expect(p.jezik).toBe('en');
    expect(p.email).toBe('ana@example.me');
  });
  test('labels contact messages differently and trims the name', () => {
    expect(buildPayload({ name: ' Marko ' }, 'contact', 'K', 'me').subject).toBe('Poruka sa sajta — Marko');
  });
});
