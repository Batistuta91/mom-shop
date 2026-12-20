/**
 * שרת החנות – Google Apps Script
 * שומר את התכשיטים בגיליון ואת התמונות בתיקייה בגוגל דרייב.
 *
 * לפני הפריסה: שנו את הסיסמה למטה לסיסמה של אורה.
 */
const ADMIN_PASSWORD = 'שנו-אותי-1234';   // סיסמה התחלתית. אחרי שאורה משנה סיסמה מהאתר, הסיסמה הזו כבר לא בתוקף.

const SHEET_NAME = 'מוצרים';
const HEADERS = ['id', 'name', 'price', 'category', 'desc', 'imageId', 'soldOut', 'order', 'created', 'alt', 'stock'];

// ---------- קריאה (כל הגולשים) ----------
function doGet(e) {
  return json({ ok: true, products: readProducts(), settings: readSettings() });
}

// ---------- כתיבה (רק עם סיסמה) ----------
function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json({ ok: false, error: 'בקשה לא תקינה' }); }

  if (!checkPassword(req.password)) {
    Utilities.sleep(1000);
    return json({ ok: false, error: 'סיסמה שגויה' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    switch (req.action) {
      case 'login':  return json({ ok: true });
      case 'changePassword': changePassword(req.newPassword); return json({ ok: true });
      case 'save':   return json({ ok: true, product: saveProduct(req.product || {}, req.image) });
      case 'delete': deleteProduct(req.id); return json({ ok: true });
      case 'stock':  return json({ ok: true, stock: setStock(req.id, req.stock) });
      case 'settings': return json({ ok: true, settings: saveSettings(req.settings || {}, req.heroImage) });
      case 'reorder': reorder(req.ids || []); return json({ ok: true });
      default:       return json({ ok: false, error: 'פעולה לא מוכרת' });
    }
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------- סיסמה ----------
function hashPw(pw, salt) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pw, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}

function checkPassword(pw) {
  if (typeof pw !== 'string' || !pw) return false;
  const props = PropertiesService.getScriptProperties();
  const hash = props.getProperty('PW_HASH');
  if (!hash) return pw === ADMIN_PASSWORD;                 // עוד לא שונתה – הסיסמה ההתחלתית
  return hashPw(pw, props.getProperty('PW_SALT')) === hash;
}

function changePassword(newPw) {
  newPw = String(newPw || '');
  if (newPw.length < 8) throw new Error('הסיסמה החדשה צריכה להיות לפחות 8 תווים');
  const salt = Utilities.getUuid();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('PW_SALT', salt);
  props.setProperty('PW_HASH', hashPw(newPw, salt));
}

// שכחה את הסיסמה? מריצים את הפונקציה הזו מהעורך, והסיסמה חוזרת להיות ADMIN_PASSWORD שלמעלה
function resetPassword() {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('PW_HASH');
  props.deleteProperty('PW_SALT');
  Logger.log('הסיסמה אופסה. הסיסמה עכשיו היא זו שכתובה ב-ADMIN_PASSWORD.');
}

// ---------- עזר ----------
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
  }
  // עמודות טקסט נשמרות כטקסט (אחרת גוגל הופך "0545..." או "123" למספר)
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FMT_V1')) { ['B:B', 'D:E', 'J:J'].forEach(a => sh.getRange(a).setNumberFormat('@')); props.setProperty('FMT_V1', '1'); }
  // גיליון ישן בלי כל העמודות – משלים כותרות
  if (sh.getLastColumn() < HEADERS.length) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  return sh;
}

function folder() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('תמונות החנות');
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}

function readProducts() {
  const sh = sheet();
  const values = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), HEADERS.length).getValues();
  values.shift();
  return values
    .filter(r => r[0])
    .map(r => {
      const p = {};
      HEADERS.forEach((h, i) => p[h] = r[i]);
      ['name', 'category', 'desc', 'alt'].forEach(k => p[k] = String(p[k]));
      p.price = Number(p.price) || 0;
      p.order = Number(p.order) || 0;
      p.soldOut = p.soldOut === true || p.soldOut === 'TRUE';
      p.created = p.created ? new Date(p.created).getTime() : 0;
      p.stock = (p.stock === '' || p.stock === null) ? '' : Number(p.stock);
      return p;
    })
    .sort((a, b) => a.order - b.order || b.created - a.created);
}

function findRow(sh, id) {
  const ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (let i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1;
  return -1;
}

function saveImage(image) {
  // image = { data: base64 בלי הקידומת, type: 'image/jpeg', name: '...' }
  const blob = Utilities.newBlob(Utilities.base64Decode(image.data), image.type || 'image/jpeg', image.name || 'photo.jpg');
  const file = folder().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getId();
}

function saveProduct(p, image) {
  const sh = sheet();
  const name = String(p.name || '').trim();
  if (!name) throw new Error('חסר שם לתכשיט');

  let row = p.id ? findRow(sh, p.id) : -1;
  let old = null;
  if (row > 0) old = sh.getRange(row, 1, 1, HEADERS.length).getValues()[0];

  let imageId = old ? old[5] : '';
  if (image && image.data) {
    if (imageId) { try { DriveApp.getFileById(imageId).setTrashed(true); } catch (e) {} }
    imageId = saveImage(image);
  }

  const rec = [
    old ? old[0] : Utilities.getUuid().slice(0, 8),
    name,
    Number(p.price) || 0,
    String(p.category || 'אחר').trim(),
    String(p.desc || '').trim(),
    imageId,
    !!p.soldOut,
    old ? old[7] : 0,
    old ? old[8] : new Date(),
    String(p.alt || '').trim(),
    cleanStock(p.stock)
  ];

  if (row > 0) sh.getRange(row, 1, 1, HEADERS.length).setValues([rec]);
  else sh.appendRow(rec);

  const out = {};
  HEADERS.forEach((h, i) => out[h] = rec[i]);
  out.created = new Date(out.created).getTime();
  return out;
}

// ---------- הגדרות האתר (טקסטים ופרטי עסק) ----------
const SETTINGS_SHEET = 'הגדרות';
const SETTING_KEYS = ['shopName','tagline','heroTitle','heroText','heroImageId','aboutTitle','aboutText',
  'fact1Title','fact1Text','fact2Title','fact2Text','fact3Title','fact3Text',
  'step1Title','step1Text','step2Title','step2Text','step3Title','step3Text',
  'phone','phoneShown','email','ownerName','businessId','businessType','address',
  'shipping','deliveryDays','payment','a11yCoordinator',
  'colorMain','colorAccent','colorGold'];

function settingsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SETTINGS_SHEET);
  if (!sh) { sh = ss.insertSheet(SETTINGS_SHEET); sh.appendRow(['key', 'value']); sh.setRightToLeft(true); }
  sh.getRange('B:B').setNumberFormat('@');   // ערכים נשמרים כטקסט (טלפון עם 0 בהתחלה)
  return sh;
}

function readSettings() {
  const vals = settingsSheet().getDataRange().getValues();
  const out = {};
  vals.slice(1).forEach(r => { if (SETTING_KEYS.indexOf(r[0]) >= 0) out[r[0]] = String(r[1]); });
  return out;
}

function saveSettings(input, heroImage) {
  const cur = readSettings();
  SETTING_KEYS.forEach(k => { if (k in input && k !== 'heroImageId') cur[k] = String(input[k] == null ? '' : input[k]).slice(0, 3000); });
  if (input.removeHeroImage && cur.heroImageId) { try { DriveApp.getFileById(cur.heroImageId).setTrashed(true); } catch (e) {} cur.heroImageId = ''; }
  if (heroImage && heroImage.data) {
    if (cur.heroImageId) { try { DriveApp.getFileById(cur.heroImageId).setTrashed(true); } catch (e) {} }
    cur.heroImageId = saveImage(heroImage);
  }
  const sh = settingsSheet();
  sh.getRange(2, 1, Math.max(1, sh.getLastRow()), 2).clearContent();
  const rows = Object.keys(cur).map(k => [k, cur[k]]);
  if (rows.length) sh.getRange(2, 1, rows.length, 2).setValues(rows);
  return cur;
}

// ריק = ללא הגבלה, אחרת מספר שלם 0 ומעלה
function cleanStock(v) {
  if (v === '' || v === null || v === undefined) return '';
  const n = Math.max(0, Math.floor(Number(v)));
  return isNaN(n) ? '' : n;
}

function setStock(id, stock) {
  const sh = sheet();
  const row = findRow(sh, id);
  if (row < 0) throw new Error('התכשיט לא נמצא');
  const v = cleanStock(stock);
  sh.getRange(row, HEADERS.indexOf('stock') + 1).setValue(v);
  return v;
}

function deleteProduct(id) {
  const sh = sheet();
  const row = findRow(sh, id);
  if (row < 0) return;
  const imageId = sh.getRange(row, 6).getValue();
  if (imageId) { try { DriveApp.getFileById(imageId).setTrashed(true); } catch (e) {} }
  sh.deleteRow(row);
}

function reorder(ids) {
  const sh = sheet();
  ids.forEach((id, i) => {
    const row = findRow(sh, id);
    if (row > 0) sh.getRange(row, 8).setValue(i + 1);
  });
}

// הריצו פעם אחת מהעורך כדי לאשר הרשאות לגיליון ולדרייב
function setup() {
  sheet();
  settingsSheet();
  folder();
  Logger.log('מוכן! עכשיו: פריסה > פריסה חדשה > אפליקציית אינטרנט');
}
