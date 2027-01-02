// סרגל עליון ותחתון משותפים לאתר: <site-header> ו-<site-footer>.
// שימוש: בתוך <head> -> <script src="/assets/site.js"></script>
// ובגוף הדף: <site-header></site-header> ... <site-footer></site-footer>
// בדף הבית מוסיפים את התכונה home כדי להסתיר את הקישור "דף הבית".
// אפשר לכוון את רוחב התוכן: <site-header style="--tp-max:42rem">
(function () {
  var PAYBOX = 'https://links.payboxapp.com/dZ5410C6mZb';

  // הטקסטים של הסרגל התחתון – לשנות כאן
  var FOOTER_NOTE = 'אני התלהבתי, הבינה עזרה לבצע, אתם מוזמנים להשתמש (ולהזכיר מאיפה זה בא)';
  var FOOTER_WRITE = 'צור/י קשר';
  var FOOTER_THANKS = 'רוצים להגיד תודה? קפה קטן יתקבל בשמחה';

  var LOGO =
    '<svg class="logo" viewBox="0 0 100 100" fill="none" aria-hidden="true">' +
    '<path d="M50 14 L86 35 V75 L50 96 L14 75 V35 Z" stroke="#0284C7" stroke-width="6.5" stroke-linejoin="round"/>' +
    '<path d="M50 55 V96" stroke="#0284C7" stroke-width="5.5" stroke-linecap="round"/>' +
    '<path d="M14 35 L50 55 L86 35" stroke="#1E1B4B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="50" cy="34.5" r="7.5" fill="#EAB308"/></svg>';

  var ICON_ATTRS = 'class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var HOME_ICON =
    '<svg ' + ICON_ATTRS + '><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>' +
    '<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
  var COFFEE_ICON =
    '<svg ' + ICON_ATTRS + '><path d="M10 2v2"/><path d="M14 2v2"/><path d="M6 2v2"/>' +
    '<path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>';

  var MAIL_ICON =
    '<svg ' + ICON_ATTRS + '><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>';

  function writeLink(cls, inner) {
    return '<a class="' + cls + '" href="/write/?from=' + encodeURIComponent(location.pathname) + '">' + inner + '</a>';
  }
  var ON_WRITE = location.pathname.indexOf('/write/') === 0;

  var NAME =
    '<span class="name">תאיר פניני</span><span class="sep" aria-hidden="true">|</span><span class="slogan">מרחב לחשיבה</span>';

  var BASE_CSS =
    ':host{all:initial;display:block;direction:rtl;font-family:"Assistant",system-ui,sans-serif;' +
    '--ink:#1E1B4B;--accent:#0284C7;--accent-dark:#0369A1;--text:#334155;--muted:#64748B;--line:#E2E8F0;--surface:#FFFFFF}' +
    '*{box-sizing:border-box}' +
    '.in{max-width:var(--tp-max,72rem);margin:0 auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}' +
    'a{color:inherit;text-decoration:none}' +
    'a:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:8px}' +
    '.brand{display:flex;align-items:center;gap:10px;color:var(--ink);min-width:0}' +
    '.logo{display:block;flex-shrink:0}' +
    '.name{font-weight:700}' +
    '.sep{color:#CBD5E1;font-weight:400}' +
    '.slogan{color:var(--accent);font-weight:600}' +
    '.ic{width:1.15em;height:1.15em;flex-shrink:0;display:block}' +
    '.acts{display:flex;align-items:center;gap:8px}' +
    '.link{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;color:var(--muted);font-weight:600}' +
    '.link:hover{background:#F1F5F9;color:var(--ink)}' +
    // מצב כהה: רק בדפים שמוסיפים את התכונה dark (כרגע אות-אות)
    ':host([dark]){--ink:#F3F4FB;--accent:#7DD3FC;--accent-dark:#BAE6FD;--text:#E5E7F2;--muted:#B0B5CB;--line:#34335A;--surface:#14132B}' +
    ':host([dark]) .logo path:last-of-type{stroke:#EDEDED}' +
    ':host([dark]) .bar{background:rgba(20,19,43,.94)}:host([dark]) .drop{background:#262548}' +
    ':host([dark]) :is(.link:hover,.menu[open]>summary,.sub button:hover,.sub.open button,.drop a:hover){background:#3D3C69}';

  var HEADER_CSS =
    ':host{position:sticky;top:0;z-index:50}' +
    '.bar{background:rgba(255,255,255,.92);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-bottom:1px solid var(--line);padding:12px 0}' +
    '.brand{font-size:1.2rem;line-height:1.2}' +
    '.logo{width:38px;height:38px}' +
    '.acts{font-size:1rem}' +
    '.menu{position:relative}' +
    '.burger{width:42px;height:42px;padding:0;justify-content:center;color:var(--ink)}.burger .ic{width:24px;height:24px}' +
    'summary{list-style:none;cursor:pointer}summary::-webkit-details-marker{display:none}' +
    'summary:focus-visible{outline:3px solid var(--accent);outline-offset:3px}' +
    '.menu[open]>summary{background:#F1F5F9;color:var(--ink)}' +
    '.drop{position:absolute;top:calc(100% + 8px);inset-inline-end:0;width:max-content;min-width:220px;max-width:calc(100vw - 32px);max-height:calc(100vh - 90px);overflow:auto;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 8px 24px rgba(15,23,42,.1);padding:10px}' +
    '.drop b{display:block;font-size:.9rem;font-weight:600;color:var(--muted);padding:8px 12px 2px}' +
    '.sub button{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 12px;border-radius:8px;color:var(--ink);font-weight:600}' +
    '.sub button:hover,.sub.open button{background:#F1F5F9}.sub button:focus-visible{outline:3px solid var(--accent)}' +
    '.chev{color:var(--muted);transition:transform .2s ease}.sub.open .chev{transform:rotate(180deg)}' +
    '.fly{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .2s ease,visibility .2s}' +
    '.sub.open .fly{grid-template-rows:1fr;visibility:visible}' +
    '.fly>div{overflow:hidden;min-height:0;padding-inline-start:12px}' +
    '@media (prefers-reduced-motion:reduce){.fly,.chev{transition:none}}' +
    '.drop a+.sub{margin-top:8px;border-top:1px solid var(--line);padding-top:8px}' +
    '.drop a+b{margin-top:8px;border-top:1px solid var(--line);padding-top:12px}' +
    '.drop a{display:block;padding:9px 12px;border-radius:8px;color:var(--ink);font-weight:600}' +
    '.drop a:hover{background:#F1F5F9}' +
    // בפלאפון: הכפתורים הופכים לאייקונים עגולים, הטקסט נשאר גדול
    '@media (max-width:560px){' +
    '.in{padding:0 16px;gap:8px}' +
    '.brand{font-size:1.1rem;gap:8px}.logo{width:34px;height:34px}' +
    '.link{width:42px;height:42px;padding:0;justify-content:center}' +
    '.ic{width:22px;height:22px}' +
    '.lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}';

  var FOOTER_CSS =
    ':host{margin-top:auto;position:relative;z-index:10}' +
    'footer{border-top:1px solid var(--line);padding:20px 0;color:var(--muted)}' +
    '.in{justify-content:center}' +
    '.in{flex-direction:column;gap:8px}' +
    '.note{margin:0;font-size:.95rem;line-height:1.5;text-align:center;text-wrap:balance}' +
    '.sign{font-size:.95rem;color:var(--ink);display:flex;align-items:center;gap:8px}' +
    '.sign .logo{width:22px;height:22px}' +
    '.sign .sep{margin:0 .35em}' +
    '.sign .slogan{font-weight:600}' +
    '.small{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px}' +
    '.thanks{display:inline-flex;align-items:center;gap:6px;font-size:.85rem;color:var(--muted);opacity:.85}' +
    '.thanks .ic{width:1em;height:1em}' +
    '.thanks:hover{opacity:1;color:var(--ink);text-decoration:underline;text-underline-offset:3px}' +
    '@media (max-width:560px){.in{padding:0 16px}}';

  var MENU_ICON =
    '<svg ' + ICON_ATTRS + '><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg>';

  var CHEVRON = '<svg ' + ICON_ATTRS.replace('"ic"', '"ic chev"') + '><path d="m6 9 6 6 6-6"/></svg>';

  // התפריט (המבורגר): להוסיף דף = להוסיף שורה
  var MENU = [
    // קבוצה נפתחת בסוף הרשימה, כדי ששום דבר לא יזוז מתחתיה
    ['הוראה: 3 יח"ל', [
      ['/math/y11/bagrut/', 'שאלות בגרות לפי נושא']
    ]],
    ['חידות', [
      ['/riddles/kitten.html', 'החתלתול בחמישה חדרים'],
      ['/riddles/pancakes.html', 'חידת הפנקייק'],
      ['/riddles/frogs.html', 'הצפרדעים הקופצות'],
      ['/ot-ot/', 'אות-אות 1'],
      ['/ot-ot/2/', 'אות-אות 2']
    ], true]
  ];

  function actions(isHome) {
    var menu = MENU.map(function (g) {
      var links = g[1].map(function (w) { return '<a href="' + w[0] + '">' + w[1] + '</a>'; }).join('');
      // g[2] = קבוצה סגורה: נפתחת במעבר עכבר, ובמסך מגע בלחיצה
      return g[2]
        ? '<div class="sub"><button type="button" aria-expanded="false" aria-controls="fly">' + g[0] + CHEVRON + '</button><div class="fly" id="fly"><div>' + links + '</div></div></div>'
        : '<b>' + g[0] + '</b>' + links;
    }).join('');
    return (isHome ? '' : '<a class="link" href="/" title="דף הבית">' + HOME_ICON + '<span class="lbl">דף הבית</span></a>') +
      '<details class="menu"><summary class="link burger" title="תפריט" aria-label="תפריט">' + MENU_ICON + '</summary>' +
      '<div class="drop">' + (ON_WRITE ? '' : writeLink('', FOOTER_WRITE)) + menu + '</div></details>';
  }

  // סגירת התפריט בלחיצה מחוץ לו או ב-Esc
  function wireMenu(host) {
    var d = host.shadowRoot.querySelector('.menu');
    if (!d) return;
    document.addEventListener('click', function (e) { if (e.composedPath().indexOf(d) < 0) d.open = false; });
    host.shadowRoot.querySelectorAll('.sub').forEach(function (sub) {
      var btn = sub.querySelector('button'), timer, openedAt = 0;
      function set(open) {
        clearTimeout(timer);
        if (open && !sub.classList.contains('open')) openedAt = Date.now();
        sub.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open);
      }
      // עכבר: השהיה קצרה, כדי שמעבר מקרי לא יפתח ויציאה קטנה לא תסגור
      sub.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(set, 80, true); }
      });
      sub.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(set, 300, false); }
      });
      // לחיצה פותחת וסוגרת, אבל לא סוגרת מיד אחרי שהמעבר פתח
      btn.addEventListener('click', function () {
        var open = sub.classList.contains('open');
        if (open && Date.now() - openedAt < 300) return;
        set(!open);
      });
      d.addEventListener('toggle', function () { if (!d.open) set(false); });
    });
    host.shadowRoot.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); }
    });
  }

  function define(name, render) {
    if (customElements.get(name)) return;
    customElements.define(name, class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        this.attachShadow({ mode: 'open' }).innerHTML = render(this.hasAttribute('home'));
        wireMenu(this);
      }
    });
  }

  define('site-header', function (isHome) {
    return '<style>' + BASE_CSS + HEADER_CSS + '</style>' +
      '<div class="bar"><div class="in">' +
      '<a class="brand" href="/" aria-label="תאיר פניני | מרחב לחשיבה – לדף הבית">' + LOGO + NAME + '</a>' +
      '<nav class="acts" aria-label="ניווט באתר">' + actions(isHome) + '</nav>' +
      '</div></div>';
  });

  // בדף הבית יש כרטיס Paybox משלו, אז שם לא מציגים את שורת התודה
  define('site-footer', function (isHome) {
    return '<style>' + BASE_CSS + FOOTER_CSS + '</style>' +
      '<footer><div class="in">' +
      '<a class="sign" href="/">' + LOGO + '<span>' + NAME + '</span></a>' +
      '<p class="note">' + FOOTER_NOTE + '</p>' +
      '<div class="small">' +
      (ON_WRITE ? '' : writeLink('thanks', MAIL_ICON + FOOTER_WRITE)) +
      (isHome ? '' : '<a class="thanks" href="' + PAYBOX + '" target="_blank" rel="noopener noreferrer">' + COFFEE_ICON + FOOTER_THANKS + '</a>') +
      '</div>' +
      '</div></footer>';
  });

  // favicon וגופן, אם הדף עוד לא טוען אותם
  var head = document.head;
  if (!document.querySelector('link[rel~="icon"]')) {
    var icon = document.createElement('link');
    icon.rel = 'icon'; icon.type = 'image/svg+xml'; icon.href = '/favicon.svg';
    head.appendChild(icon);
  }
  if (!document.querySelector('link[href*="family=Assistant"]')) {
    var font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700&display=swap';
    head.appendChild(font);
  }
})();
