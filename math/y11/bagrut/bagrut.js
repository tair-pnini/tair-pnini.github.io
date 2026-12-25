document.addEventListener('click', async (ev) => {
  if (ev.target.closest('[data-print]')) {
    // בשאלון דמה הצילומים נטענים רק כשמסמנים, לכן מחכים להם לפני ההדפסה
    await Promise.all([...document.querySelectorAll('section[data-q]:not([hidden]) img')].map(i => i.decode().catch(() => {})));
    window.print();
  }
  const b = ev.target.closest('[data-copy]');
  if (!b) return;
  const url = location.origin + location.pathname + (document.querySelector('[data-mix]') ? location.hash : ''), label = b.textContent;
  try { await navigator.clipboard.writeText(url); b.textContent = 'הקישור הועתק'; }
  catch (err) { window.prompt('הקישור:', url); return; }
  setTimeout(() => { b.textContent = label; }, 2000);
});

// דף הדפסה לפי נושא: מדפיסים רק את השאלות המסומנות, ואת התשובות שלהן
const picks = [...document.querySelectorAll('.pick .row input')];
function refresh() {
  const on = new Set(picks.filter(i => i.checked).map(i => i.value));
  document.querySelectorAll('[data-q]').forEach(el => { el.hidden = !on.has(el.dataset.q); });
  document.querySelectorAll('section[data-q]:not([hidden]) img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  document.querySelector('.keys').hidden = !on.size || !document.querySelector('[data-keys]').checked;
  document.querySelectorAll('.group').forEach(g => { const n = g.querySelectorAll('.row input:checked').length; g.querySelector('[data-chosen]').textContent = n === 1 ? 'נבחרה 1' : n ? 'נבחרו ' + n : ''; });
  document.querySelector('[data-print]').disabled = !on.size;
  if (document.querySelector('[data-mix]')) history.replaceState(null, '', on.size ? '#q=' + [...on].join(',') : location.pathname);
  document.querySelector('[data-count]').textContent = !on.size ? 'עוד לא נבחרו שאלות' : on.size === 1 ? 'נבחרה שאלה אחת' : 'נבחרו ' + on.size + ' שאלות';
}
if (picks.length) {
  picks.forEach(i => i.addEventListener('change', refresh));
  document.querySelectorAll('[data-all]').forEach(b => b.addEventListener('click', () => { picks.forEach(i => { i.checked = !!b.dataset.all; }); refresh(); }));
  document.querySelector('[data-keys]').addEventListener('change', refresh);
  const title = document.querySelector('[data-title]'), mix = document.querySelector('[data-mix]');
  if (title) {
    const head = () => { document.querySelector('[data-head]').textContent = title.value; };
    title.addEventListener('input', head); head();
  }
  // בשאלון דמה הבחירה נשמרת בכתובת (#q=...), כך שאפשר לשמור או לשלוח קישור לשאלון שנבנה
  if (mix) {
    const saved = new Set((location.hash.match(/q=([\w,-]+)/) || ['', ''])[1].split(','));
    picks.forEach(i => { i.checked = saved.has(i.value); });
  }
  if (mix) mix.addEventListener('click', () => {
    picks.forEach(i => { i.checked = false; });
    document.querySelectorAll('.group[data-grade="11"]').forEach(g => { const l = g.querySelectorAll('.row input'); l[Math.floor(Math.random() * l.length)].checked = true; });
    refresh();
  });
  refresh();
}
