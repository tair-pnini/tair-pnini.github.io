// אות-אות: החידה נשמרת בתוך הקישור עצמו (אחרי ה-#). אין שרת ואין גיליון, והציטוט לא נשלח לשום מקום.
// מבנה: [עמודות + סימון מקור] [בדיקת תקינות] [ציטוט] 0 [מקור], ואם יש גם 0 [שם היוצר/ת], ב-base64url, ובסוף האות z
// (כדי שהקישור לא ייגמר בסימן שוואטסאפ משמיט, ולזהות קישור שנחתך).
const OtLink = (() => {
  const MIN_COLS = 6, MAX_COLS = 16, MAX_QUOTE = 160, MIN_LETTERS = 10, MAX_SOURCE = 40, MAX_BY = 30;
  const SOURCE_IN_GAME = 64;

  // אות עברית = בית אחד, כדי שהקישור יהיה קצר
  function toBytes(text) {
    return [...text].flatMap((ch) => {
      const c = ch.codePointAt(0);
      if (c < 128) return [c];
      if (c >= 0x590 && c < 0x600) return [c - 0x590 + 128];
      return [0xff, 128 | (c >> 14), 128 | ((c >> 7) & 127), 128 | (c & 127)]; // בלי בית 0, שמפריד בין ציטוט למקור
    });
  }
  function fromBytes(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      if (b < 128) out += String.fromCharCode(b);
      else if (b < 0xf0) out += String.fromCharCode(b - 128 + 0x590);
      else { out += String.fromCodePoint(((bytes[i + 1] & 127) << 14) | ((bytes[i + 2] & 127) << 7) | (bytes[i + 3] & 127)); i += 3; }
    }
    return out;
  }

  const hash = (bytes) => bytes.reduce((h, b) => Math.imul(h ^ b, 16777619) >>> 0, 2166136261);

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

  function encode({ quote, source, cols, sourceInGame, by = '' }) {
    const head = cols + (sourceInGame ? SOURCE_IN_GAME : 0);
    const body = [...toBytes(tidy(quote)), 0, ...toBytes(tidy(source))];
    if (tidy(by)) body.push(0, ...toBytes(tidy(by)));
    const bytes = [head, hash([head, ...body]) & 255, ...body];
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + 'z';
  }

  // מחזיר PUZZLE למנוע, או null אם הקישור חסר או פגום
  function decode(code) {
    try {
      if (!code.endsWith('z')) return null;
      const raw = atob(code.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/'));
      const [head, sum, ...body] = [...raw].map((c) => c.charCodeAt(0));
      if ((hash([head, ...body]) & 255) !== sum) return null;
      const cols = head & 63;
      const cut = body.indexOf(0);
      const end = body.indexOf(0, cut + 1);
      const main = end < 0 ? body : body.slice(0, end);
      const quote = fromBytes(body.slice(0, cut));
      const source = fromBytes(main.slice(cut + 1));
      const by = end < 0 ? '' : fromBytes(body.slice(end + 1));
      const seed = hash([head, ...main]); // בלי שם היוצר/ת, כדי שהוספת שם לא תערבב מחדש את האותיות
      if (cut < 0 || cols < MIN_COLS || cols > MAX_COLS) return null;
      const size = letters(quote).length;
      if (size < MIN_LETTERS || size > MAX_QUOTE || source.length > MAX_SOURCE || by.length > MAX_BY) return null;
      const puzzle = { quote, source, cols, seed, by };
      // מקור שלא משתתף בחידה עובר ל-sourceNote, והמנוע מציג אותו במסך הסיום
      if (!(head & SOURCE_IN_GAME)) { puzzle.source = ''; puzzle.sourceNote = source; }
      return puzzle;
    } catch { return null; }
  }

  // ההבהרה שמעל הטבלה, במשחק ובדף המודפס
  function credit(by) {
    return by
      ? `חידה מאת ${by}. הציטוט נבחר על ידי מי שיצר את החידה, ולא על ידי תאיר פניני.`
      : 'את החידה הזו יצרו משתמשי האתר. הציטוט הוא בחירה שלהם, ולא של תאיר פניני.';
  }

  return { credit, encode, decode, tidy, letters, MIN_COLS, MAX_COLS, MAX_QUOTE, MIN_LETTERS, MAX_SOURCE, MAX_BY };
})();
