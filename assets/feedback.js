// תיבת ההודעות של דף "צור/י קשר" (/write/), שהסרגל התחתון מקשר אליו. אפשר לשים אותה גם בדף אחר:
//   <script src="/assets/feedback.js" defer></script>  ובמקום המתאים  <site-feedback></site-feedback>
// ההודעה, שדות הרשות ושם הדף נשלחים לגיליון של תאיר דרך Apps Script (הקוד: _local/feedback/feedback.gs).
(() => {
  const URL_TO_SHEET = 'https://script.google.com/macros/s/AKfycbxLXwvCFl8jfvzBxQdKZA4Wk-xyLqDDeI4o_DMGjXpd4pU7KLzK7SxWJ6x0B4DlGtkGZg/exec';
  const CSS = `
    :host { display: block; direction: rtl; font-family: 'Assistant', system-ui, sans-serif; line-height: 1.45;
      --ink: #1e1b4b; --muted: #5b6078; --box: #fff; --main: #1e1b4b; color: var(--ink); }
    :host([dark]) { --ink: #f3f4fb; --muted: #b0b5cb; --box: #262548; --main: #4f4b8f; }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    form { max-width: var(--tp-max, 560px); border-top: 3px solid #eab308; padding-top: 16px; }
    label { display: block; font-weight: 600; margin-bottom: 4px; }
    label[for=note] { font-size: 1.15rem; font-weight: 700; }
    fieldset { border: 0; margin: 22px 0 0; padding: 0; display: grid; gap: 12px; }
    @media (min-width: 560px) { fieldset { grid-template-columns: 2fr 3fr; } .wide { grid-column: 1 / -1; } }
    .ai { margin: 20px 0 0; }
    .ai + .row { margin-top: 10px; }
    h2 { font-size: 2rem; line-height: 1.15; margin: 0 0 12px; }
    h2:focus { outline: 0; }
    .done p { color: inherit; font-size: 1.05rem; margin: 0 0 6px; }
    .done .aside { color: var(--muted); font-size: .95rem; }
    .done .row { margin-top: 24px; }
    .back { display: inline-flex; align-items: center; min-height: 44px; padding: 6px 18px; border-radius: 4px; font-weight: 600; color: #fff; background: var(--main); text-decoration: none; }
    .again { color: inherit; background: none; border: 1px solid var(--muted); }
    legend { padding: 0; margin-bottom: 10px; color: var(--muted); }
    p { margin: 2px 0 8px; color: var(--muted); font-size: .95rem; }
    textarea { min-height: 5.5em; resize: vertical; }
    textarea, fieldset input { display: block; width: 100%; padding: 10px 12px; font: inherit; color: inherit;
      background: var(--box); border: 1px solid var(--muted); border-radius: 4px; }
    .row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
    button { font: inherit; font-weight: 600; min-height: 44px; padding: 6px 18px; color: #fff; background: var(--main);
      border: 0; border-radius: 4px; cursor: pointer; }
    button:disabled { opacity: .5; }
    :focus-visible { outline: 3px solid #eab308; outline-offset: 2px; }
    .trap { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); border: 0; padding: 0; }`;

  customElements.define('site-feedback', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      if (!URL_TO_SHEET && location.hostname !== 'localhost') { this.hidden = true; return; }
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${CSS}</style>
        <form autocomplete="off">
          <label for="note">מה רצית לספר או להציע לי?</label>
          <textarea id="note" maxlength="1000"></textarea>
          <fieldset>
            <legend>ואם בא לך, גם (לא חובה):</legend>
            <div><label for="name">איך קוראים לך?</label><input id="name" type="text" maxlength="80" autocomplete="name"></div>
            <div><label for="contact">מייל ו/או טלפון, אם תרצה/י שאחזור אליך</label><input id="contact" type="text" maxlength="120"></div>
            <div class="wide"><label for="how">איך הגעת אליי?</label><input id="how" type="text" maxlength="200"></div>
          </fieldset>
          <input class="trap" type="text" tabindex="-1" aria-hidden="true">
          <p class="ai">אני לא מבטיחה שאקרא הכל לבד (תודה על הבינה המלאכותית!).</p>
          <div class="row"><button>שליחה</button><span role="status"></span></div>
        </form>
        <div class="done" hidden>
          <h2 tabindex="-1">תודה שכתבת לי 💛</h2>
          <p>ההודעה הגיעה.</p>
          <p>אם לא עניתי, ונראה לך שפספסתי - זה לא אישי. אפשר לנסות אותי שוב ו/או באמצעים אחרים.</p>
          <p class="aside">הפרעת הקשב המופלאה והמאתגרת שלי :)&rlm;</p>
          <div class="row"><a class="back"></a><button type="button" class="again">לכתוב עוד משהו</button></div>
        </div>`;
      const $ = (q) => root.querySelector(q);
      // הסרגל התחתון מעביר מאיזה דף הגיעו
      const from = new URLSearchParams(location.search).get('from') || '';
      const known = /^\/(?!\/)[\w\-.\/%]*$/.test(from); // רק כתובת בתוך האתר
      const page = known ? from : location.pathname;
      $('.back').href = known ? from : '/';
      $('.back').textContent = known && from !== '/' ? 'חזרה לדף שהיית בו' : 'לדף הבית';
      // חזרה אמיתית אחורה (כמו בכפתור הדפדפן) שומרת גם את מה שאחרי # בכתובת, כמו חידה של אות-אות
      $('.back').addEventListener('click', (e) => {
        if (known && history.length > 1 && document.referrer.startsWith(location.origin + from)) { e.preventDefault(); history.back(); }
      });
      const done = (on) => {
        $('form').hidden = on;
        $('.done').hidden = !on;
        this.dispatchEvent(new CustomEvent('sent', { detail: on }));
        (on ? $('h2') : $('#note')).focus({ preventScroll: true });
      };
      $('.again').addEventListener('click', () => done(false));
      // דף אחר באתר יכול להכין התחלה של הודעה (כרגע: הצעת ציטוט מאות-אות)
      try {
        const ready = sessionStorage.getItem('write-note');
        if (ready) { $('#note').value = ready.slice(0, 1000); sessionStorage.removeItem('write-note'); }
      } catch { /* בלי מילוי מראש */ }
      const say = (t) => { $('[role=status]').textContent = t; };
      $('form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = $('#note').value.trim();
        if (!text) return say('עוד לא נכתב כלום.');
        if (!URL_TO_SHEET) { // במחשב המקומי בלבד: מראים את מסך התודה בלי לשלוח
          $('.done p').textContent = 'תצוגה לדוגמה: ההודעה לא נשלחה, כי הדף עוד לא מחובר לגיליון.';
          return done(true);
        }
        $('button').disabled = true;
        say('בשליחה…');
        let ok = false;
        try {
          // רק הנתיב של הדף, בלי מה שאחרי # או ? (שם נמצאת החידה)
          const body = JSON.stringify({ text, page, name: $('#name').value, contact: $('#contact').value, how: $('#how').value, website: $('.trap').value });
          ok = (await (await fetch(URL_TO_SHEET, { method: 'POST', body })).json()).ok === true;
        } catch { /* ok נשאר false */ }
        $('button').disabled = false;
        if (!ok) return say('השליחה לא הצליחה. הטקסט נשאר כאן, אפשר לנסות שוב.');
        $('form').reset();
        say('');
        done(true);
      });
    }
  });
})();
