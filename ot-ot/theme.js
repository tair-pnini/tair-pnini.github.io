// אות-אות: מצב בהיר/כהה. ברירת המחדל לפי המכשיר, והבחירה נשמרת בדפדפן.
(() => {
  const KEY = 'ot-ot-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const isDark = () => (saved() || (system.matches ? 'dark' : 'light')) === 'dark';
  let button;

  function apply() {
    const dark = isDark();
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelectorAll('site-header, site-footer').forEach((el) => el.toggleAttribute('dark', dark));
    if (!button) return;
    const label = dark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dark ? SUN : MOON}</svg>`;
  }

  apply();
  system.addEventListener('change', apply);
  addEventListener('storage', (e) => { if (e.key === KEY) apply(); }); // גם התצוגה המקדימה מתעדכנת
  addEventListener('DOMContentLoaded', () => {
    const row = document.querySelector('.title');
    if (row) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'theme';
      button.addEventListener('click', () => {
        try { localStorage.setItem(KEY, isDark() ? 'light' : 'dark'); } catch { /* בלי שמירה */ }
        apply();
      });
      row.append(button);
    }
    apply();
  });
})();
