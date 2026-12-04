export function initMenu(): void {
  const button = document.querySelector<HTMLButtonElement>('.site-header .menu');
  const nav = document.getElementById('main-nav');
  if (!button || !nav) return;
  const set = (open: boolean) => {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); button.focus(); } });
}
