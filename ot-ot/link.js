// אות-אות: החידה נשמרת בתוך הקישור עצמו (אחרי ה-#). אין שרת ואין גיליון, והציטוט לא נשלח לשום מקום.
// הקישור מתחיל במספר הגרסה של הקידוד ("1"). אחרי שקישורים נשלחו, לא משנים גרסה קיימת (גם לא את הטבלה שלה):
// כותבים גרסה חדשה, מוסיפים אותה ל-VERSIONS, ומשאירים את הישנות כדי שקישורים ישנים ימשיכו להיפתח.
const OtLink = (() => {
  const MIN_COLS = 6, MAX_COLS = 16, MAX_QUOTE = 160, MIN_LETTERS = 10, MAX_SOURCE = 40, MAX_BY = 30;

  const hash = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);

  // סדר בטקסט שהודבק: שורה חדשה = רווח, וסימן פיסוק שנדבק בין שתי מילים לא מחבר אותן
  function tidy(text) {
    return text
      .normalize('NFKC')
      .replace(/[\u0000-\u001f]/g, ' ')
      .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
      .replace(/([א-ת])[–—]([א-ת])/g, '$1 – $2')
      .replace(/([א-ת][,.;:!?/)]+)(?=[א-ת])/g, '$1 ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // אותו ניקוי כמו clean במנוע: רק אותיות רגילות ורווחים
  const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function letters(text) {
    return text
      .replace(/[\u0591-\u05c7]/g, (c) => (c === '\u05be' ? ' ' : ''))
      .replace(/-/g, ' ')
      .replace(/[ךםןףץ]/g, (c) => FINALS[c])
      .replace(/[^א-ת ]/g, '')
      .replace(/ +/g, ' ')
      .trim();
  }

  // ---- גרסה 1 ----
  // אות נפוצה תופסת פחות מקום (קידוד rANS): כל החידה הופכת למספר אחד גדול, שנכתב בספרות ובאותיות באנגלית.
  // המספר = שכיחות משוערת בעברית. END מסיים שדה, והקבוצות מכסות כל תו שלא בטבלה.
  const V1 = (() => {
    const table = [
      [' ', 180], ['י', 90], ['ו', 85], ['ה', 78], ['ל', 62], ['א', 56], ['ר', 46], ['ת', 44], ['ב', 42], ['ש', 40],
      ['מ', 40], ['ם', 26], ['נ', 26], ['ע', 28], ['ד', 23], ['ח', 21], ['ק', 18], ['כ', 18], ['פ', 14], ['ט', 11],
      ['ג', 11], ['ן', 13], ['ז', 10], ['ס', 13], ['צ', 9], ['ך', 8], ['ף', 3], ['ץ', 3],
      [',', 14], ['.', 12], ['"', 5], ['?', 4], ['!', 4], ['-', 4], ["'", 3], [':', 3], ['–', 2],
      ['END', 36], ['DIGIT', 4], ['POINT', 4], ['ASCII', 3], ['OTHER', 2],
    ];
    const GROUPS = { DIGIT: [48, 10], POINT: [0x590, 112], ASCII: [0, 128], OTHER: [0, 0x110000] };
    const at = new Map();
    let sum = 0;
    for (const [sym, f] of table) { at.set(sym, { sym, f, from: sum }); sum += f; }
    const TOTAL = sum;
    const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const groupOf = (c) => Object.keys(GROUPS).find((g) => c >= GROUPS[g][0] && c < GROUPS[g][0] + GROUPS[g][1]);

    function write({ cols, sourceInGame, fields }) {
      const steps = []; // [שכיחות, התחלה, סך הכול]
      const plain = (value, size) => steps.push([1, value, size]);
      const symbol = (sym) => { const { f, from } = at.get(sym); steps.push([f, from, TOTAL]); };
      plain(cols - MIN_COLS, MAX_COLS - MIN_COLS + 1);
      plain(sourceInGame ? 1 : 0, 2);
      for (const field of fields) {
        for (const ch of field) {
          if (at.has(ch)) { symbol(ch); continue; }
          const c = ch.codePointAt(0), g = groupOf(c);
          symbol(g);
          plain(c - GROUPS[g][0], GROUPS[g][1]);
        }
        symbol('END');
      }
      let x = 1n;
      for (const [f, from, size] of steps.reverse()) {
        x = (x / BigInt(f)) * BigInt(size) + BigInt(from) + (x % BigInt(f));
      }
      x = x * 256n + BigInt(hash(fields.join('\n')) & 255); // בדיקת תקינות
      let out = '';
      for (; x > 0n; x /= 62n) out = DIGITS[Number(x % 62n)] + out;
      return out;
    }

    function read(code) {
      if (!/^[0-9A-Za-z]{1,2000}$/.test(code)) return null;
      let x = 0n;
      for (const ch of code) x = x * 62n + BigInt(DIGITS.indexOf(ch));
      const check = Number(x % 256n);
      x /= 256n;
      const plain = (size) => { const v = Number(x % BigInt(size)); x /= BigInt(size); return v; };
      const symbol = () => {
        const r = Number(x % BigInt(TOTAL));
        const { sym, f, from } = [...at.values()].find((e) => r < e.from + e.f);
        x = BigInt(f) * (x / BigInt(TOTAL)) + BigInt(r - from);
        return sym;
      };
      const cols = plain(MAX_COLS - MIN_COLS + 1) + MIN_COLS;
      const sourceInGame = plain(2) === 1;
      const fields = [];
      while (fields.length < 3) {
        let field = '';
        for (;;) {
          if (x < 1n || field.length > 1000) return null;
          const sym = symbol();
          if (sym === 'END') break;
          field += GROUPS[sym] ? String.fromCodePoint(GROUPS[sym][0] + plain(GROUPS[sym][1])) : sym;
        }
        fields.push(field);
      }
      // קישור שלם מסתיים בדיוק ב-1, ולכן קישור חתוך או משובש כמעט תמיד מתגלה
      if (x !== 1n || (hash(fields.join('\n')) & 255) !== check) return null;
      return { cols, sourceInGame, fields };
    }
    return { write, read };
  })();

  const VERSIONS = { 1: V1 };
  const CURRENT = '1';

  function encode({ quote, source, cols, sourceInGame, by = '' }) {
    return CURRENT + VERSIONS[CURRENT].write({ cols, sourceInGame, fields: [quote, source, by].map(tidy) });
  }

  // מחזיר PUZZLE למנוע, או null אם הקישור חסר, פגום או מגרסה לא מוכרת
  function decode(code) {
    try {
      const data = VERSIONS[code[0]].read(code.slice(1));
      if (!data) return null;
      const { cols, sourceInGame, fields: [quote, source, by] } = data;
      const size = letters(quote).length;
      if (size < MIN_LETTERS || size > MAX_QUOTE || source.length > MAX_SOURCE || by.length > MAX_BY) return null;
      // הערבוב לא תלוי בשם היוצר/ת, כדי שהוספת שם לא תערבב מחדש את האותיות
      const puzzle = { quote, source, cols, by, seed: hash([cols, sourceInGame, quote, source].join('\n')) };
      // מקור שלא משתתף בחידה עובר ל-sourceNote, והמנוע מציג אותו במסך הסיום
      if (!sourceInGame) { puzzle.source = ''; puzzle.sourceNote = source; }
      return puzzle;
    } catch { return null; }
  }

  // ההבהרה שמעל הטבלה, במשחק ובדף המודפס
  function credit(by) {
    return by
      ? `חידה מאת ${by}. הציטוט נבחר על ידי מי שיצר/ה אותה, ולא על ידי תאיר פניני.`
      : 'החידה נוצרה בדף היצירה של האתר. הציטוט נבחר על ידי מי שיצר/ה אותה, ולא על ידי תאיר פניני.';
  }

  return { credit, encode, decode, tidy, letters, MIN_COLS, MAX_COLS, MAX_QUOTE, MIN_LETTERS, MAX_SOURCE, MAX_BY };
})();
