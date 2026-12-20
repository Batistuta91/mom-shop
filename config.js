/* =====================================================
   הגדרות החנות – כל הפרטים שמופיעים באתר ובעמודים המשפטיים.
   שדה ריק יופיע באתר באדום עם המילה "להשלים".
   ===================================================== */
const CONFIG = {
  // החנות
  shopName: "היצירות של אורה",
  phone: "972505555555",        // וואטסאפ: 972 ואז המספר בלי ה-0
  phoneShown: "050-555-5555",   // איך המספר יוצג באתר
  email: "",                    // מייל ליצירת קשר
  apiUrl: "https://script.google.com/macros/s/AKfycbzHMlAp9Es6kP04vrwAiL3AWuvUYRWiJ_p4Mq6Nwgbt9bks3UlwIqe5918RJz-E1c99/exec", // כתובת ה-Web App מ-Apps Script (מסתיימת ב-/exec)

  // פרטי העוסק – חובה לפי חוק הגנת הצרכן בעסקת מכר מרחוק
  ownerName: "",                // שם מלא של בעלת העסק
  businessId: "",               // מספר עוסק / ת"ז
  businessType: "עוסק פטור",    // "עוסק פטור" או "עוסק מורשה"
  address: "",                  // כתובת למשלוח הודעות ולהחזרת מוצרים

  // משלוח ואיסוף
  shipping: "איסוף עצמי בתיאום מראש, או משלוח עד הבית בתוספת תשלום שיימסר לפני אישור ההזמנה.",
  deliveryDays: "עד 7 ימי עסקים מאישור ההזמנה והתשלום",
  payment: "העברה בנקאית, ביט או פייבוקס, לאחר אישור ההזמנה בוואטסאפ.",

  // טקסטים בעמוד הבית (אפשר לערוך גם מתוך מסך הניהול)
  tagline: "תכשיטים בעבודת יד",
  heroTitle: "שרשראות ותכשיטים בעבודת יד",
  heroText: "כל פריט נוצר ביד, חרוז אחרי חרוז, ואין שני פריטים זהים.",
  heroImageId: "",
  aboutTitle: "נעים להכיר",
  aboutText: "אני יוצרת תכשיטים כבר שנים, בבית, ליד שולחן מלא בחרוזים. אני משלבת אבנים טבעיות, חרוזי זכוכית ופנינים, ומתאימה כל פריט לפי בקשה: אורך, צבעים, או שם חרוט על תליון.\nאפשר להזמין דגם מהקולקציה או לבקש משהו מיוחד לגמרי. כתבו לי ונחשוב על זה יחד.",
  fact1Title: "עבודת יד", fact1Text: "כל פריט יחיד מסוגו",
  fact2Title: "התאמה אישית", fact2Text: "אורך, צבע וחריטה לפי בקשה",
  fact3Title: "הזמנה פשוטה", fact3Text: "בוואטסאפ, עם מענה אישי",
  step1Title: "בוחרים", step1Text: "מוסיפים לסל את הפריטים שאהבתם.",
  step2Title: "שולחים בוואטסאפ", step2Text: "לוחצים \"שליחת הזמנה\" וההזמנה נפתחת בוואטסאפ, מוכנה לשליחה.",
  step3Title: "מתאמים", step3Text: "אחזור אליכם לאישור, תשלום ואיסוף או משלוח.",

  // צבעים
  colorMain: "#0f4c4a",    // רצועות עליונה ותחתונה, כותרות
  colorAccent: "#c8402a",  // כפתורי "הוספה לסל"
  colorGold: "#d9a441",    // כפתור הסל וקווי עיטור

  // נגישות
  a11yCoordinator: "",          // שם רכז/ת הנגישות (יכול להיות שם בעלת העסק)
  a11yUpdated: "דצמבר 2026"     // תאריך עדכון הצהרת הנגישות
};

/* ---------- צבעים: מחשב צבעי טקסט קריאים אוטומטית (משותף לכל העמודים) ---------- */
function applyTheme(c) {
  const hex = h => { h = String(h || "").replace("#", ""); if (h.length === 3) h = h.replace(/./g, x => x + x); const n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const lum = rgb => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(rgb[0]) + .7152 * f(rgb[1]) + .0722 * f(rgb[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const css = rgb => "rgb(" + rgb.map(Math.round).join(",") + ")";
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const W = [255, 255, 255], K = [17, 24, 24];
  const on = rgb => ratio(rgb, W) >= 4.5 ? W : K;                // טקסט על רקע צבעוני
  const ink = rgb => { let r = rgb; for (let i = 0; i < 20 && ratio(r, W) < 4.5; i++) r = mix(r, [0, 0, 0], .12); return r; }; // צבע כטקסט על לבן
  const main = hex(c.colorMain) || [15, 76, 74], acc = hex(c.colorAccent) || [200, 64, 42], gold = hex(c.colorGold) || [217, 164, 65];
  const st = document.documentElement.style, onMain = on(main);
  st.setProperty("--deep", css(main)); st.setProperty("--on-deep", css(onMain));
  st.setProperty("--on-deep-soft", onMain === W ? "rgba(255,255,255,.85)" : "rgba(17,24,24,.8)");
  st.setProperty("--deep-ink", css(ratio(main, W) >= 3 ? ink(main) : ink(acc)));
  st.setProperty("--coral", css(acc)); st.setProperty("--on-coral", css(on(acc))); st.setProperty("--coral-ink", css(ink(acc)));
  st.setProperty("--gold", css(gold)); st.setProperty("--on-gold", css(on(gold)));
  st.setProperty("--soft", css(mix(main, W, .92))); st.setProperty("--paper", css(mix(gold, W, .86))); st.setProperty("--line", css(mix(main, W, .8)));
  return { mainOk: ratio(main, onMain) >= 4.5, accOk: ratio(acc, on(acc)) >= 4.5 };
}
