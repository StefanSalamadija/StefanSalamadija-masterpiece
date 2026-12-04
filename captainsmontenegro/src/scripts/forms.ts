export type FormKind = 'join' | 'contact';
type Data = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ENDPOINT = 'https://api.web3forms.com/submit';

/** Names of the fields that are missing or invalid, in form order. */
export function validate(data: Data, kind: FormKind): string[] {
  const bad: string[] = [];
  if (!data.name?.trim()) bad.push('name');
  if (!EMAIL.test(data.email?.trim() ?? '')) bad.push('email');
  if (kind === 'contact' && !data.message?.trim()) bad.push('message');
  if (data.consent !== 'on') bad.push('consent');
  return bad;
}

export function buildPayload(data: Data, kind: FormKind, key: string, lang: string): Data {
  const name = (data.name ?? '').trim();
  return {
    ...data,
    name,
    access_key: key,
    subject: kind === 'join' ? `Nova pristupnica — ${name}` : `Poruka sa sajta — ${name}`,
    from_name: 'captainsmontenegro.me',
    botcheck: '',
    jezik: lang,
  };
}

/** Wire a form rendered by JoinForm/ContactForm. All messages come from data-msg-* attributes. */
export function initForm(form: HTMLFormElement): void {
  const { kind, key = '', lang = 'me' } = form.dataset;
  const status = form.querySelector<HTMLElement>('[role="status"]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = button.textContent ?? '';
  const msg = (name: string) => form.dataset[`msg${name}`] ?? '';
  let busy = false;

  const show = (text: string, tone: 'ok' | 'err') => {
    status.hidden = false;
    status.dataset.tone = tone;
    status.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(form);
    const data: Data = {};
    fd.forEach((v, k) => { if (typeof v === 'string') data[k] = v; });
    const honeypot = data.botcheck;
    delete data.botcheck;

    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const bad = validate(data, kind as FormKind);
    if (bad.length) {
      for (const name of bad) {
        const el = form.elements.namedItem(name);
        if (el instanceof Element) el.setAttribute('aria-invalid', 'true');
      }
      show(msg('Invalid'), 'err');
      (form.elements.namedItem(bad[0]) as HTMLElement | null)?.focus();
      return;
    }
    if (honeypot) { show(msg('Ok'), 'ok'); form.reset(); return; }
    if (!key) { show(msg('Inactive'), 'err'); return; }

    busy = true;
    button.disabled = true;
    button.textContent = msg('Sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(buildPayload(data, kind as FormKind, key, lang)),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success === true) { show(msg('Ok'), 'ok'); form.reset(); }
      else show(msg('Err'), 'err');
    } catch {
      show(msg('Err'), 'err');
    } finally {
      busy = false;
      button.disabled = false;
      button.textContent = label;
    }
  });
}
