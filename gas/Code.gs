/** SawitSync — backend Google Apps Script (Web App). Database = Google Sheets di Google Drive.
 *  File lain: Core.gs & Seed.gs (dibuat otomatis oleh `npm run build:gas`), index.html (opsional, frontend). */
var DATA_COLS = ['ritasi', 'mitra', 'armada', 'mutasiRekening', 'operasionalLain', 'users'];

function props_() { return PropertiesService.getScriptProperties(); }
function ss_() {
  var id = props_().getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  var s = SpreadsheetApp.create('SawitSync DB'); props_().setProperty('SHEET_ID', s.getId()); return s;
}
function sh_(name) {
  var s = ss_(), h = s.getSheetByName(name);
  if (!h) { h = s.insertSheet(name); h.appendRow(['key', 'json', 'updatedAt']); h.setFrozenRows(1); }
  return h;
}
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function platform_() {
  return {
    hmac: function (s, k) { return hex_(Utilities.computeHmacSha256Signature(s, k)); },
    rand: function () { return Utilities.getUuid().replace(/-/g, ''); },
    b64: function (s) { return Utilities.base64EncodeWebSafe(s, Utilities.Charset.UTF_8); },
    unb64: function (s) { return Utilities.newBlob(Utilities.base64DecodeWebSafe(s)).getDataAsString(); }
  };
}
function readAll_(name) {
  var h = sh_(name), n = h.getLastRow(); if (n < 2) return [];
  return h.getRange(2, 1, n - 1, 2).getValues().map(function (r) { return { key: String(r[0]), rec: JSON.parse(r[1]) }; });
}
function load_() {
  var m = readAll_('meta'); if (!m.length) return null;
  var db = {}; m.forEach(function (r) { db[r.key] = r.rec; });
  DATA_COLS.forEach(function (c) { db[c] = readAll_(c).map(function (r) { return r.rec; }).reverse(); }); // terbaru di depan
  return db;
}
function writeRows_(name, rows) {
  var h = sh_(name); if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, 3).clearContent();
  if (rows.length) h.getRange(2, 1, rows.length, 3).setValues(rows);
}
function saveAll_(db) {
  var now = new Date();
  writeRows_('meta', ['config', 'coa', 'meta'].map(function (k) { return [k, JSON.stringify(db[k]), now]; }));
  DATA_COLS.forEach(function (c) {
    var kf = Core.KEYS[c];
    writeRows_(c, db[c].slice().reverse().map(function (r) { return [String(r[kf]), JSON.stringify(r), now]; }));
  });
}
function persist_(out, now) {
  var by = {}; out.changed.forEach(function (c) { (by[c.col] = by[c.col] || []).push(c); });
  Object.keys(by).forEach(function (col) {
    var isMeta = col === 'config' || col === 'meta' || col === 'coa', h = sh_(isMeta ? 'meta' : col), n = h.getLastRow();
    var keys = n > 1 ? h.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    by[col].forEach(function (c) {
      var rk = isMeta ? c.col : String(c.key), i = keys.indexOf(rk);
      if (c.rec === null) { if (i >= 0) { h.deleteRow(i + 2); keys.splice(i, 1); } return; }
      var row = [rk, JSON.stringify(c.rec), new Date(now)];
      if (i >= 0) h.getRange(i + 2, 1, 1, 3).setValues([row]); else { h.appendRow(row); keys.push(rk); }
    });
  });
  if (out.audit.length) { var a = sh_('audit'); out.audit.forEach(function (x) { a.appendRow([new Date(x.ts), JSON.stringify(x), '']); }); }
}
function auditList_() {
  var h = sh_('audit'), n = h.getLastRow(); if (n < 2) return [];
  var from = Math.max(2, n - 199);
  return h.getRange(from, 2, n - from + 1, 1).getValues().map(function (r) { return JSON.parse(r[0]); }).reverse();
}
function env_() {
  var p = props_(), secret = p.getProperty('APP_SECRET');
  if (!secret || secret.length < 32) throw new Error('APP_SECRET belum diset (min 32 karakter). Jalankan setup().');
  var demoCred = {
    owner: { pass: p.getProperty('DEMO_OWNER_PASS'), pin: p.getProperty('DEMO_OWNER_PIN') },
    admin: { pass: p.getProperty('DEMO_ADMIN_PASS'), pin: p.getProperty('DEMO_ADMIN_PIN') },
    driver: { pass: p.getProperty('DEMO_DRIVER_PASS'), pin: p.getProperty('DEMO_DRIVER_PIN') }
  };
  return { secret: secret, now: Date.now(), p: platform_(), bootPass: p.getProperty('BOOT_PASS'), bootPin: p.getProperty('BOOT_PIN'), demoCred: demoCred };
}
function ensureDb_(env) {
  var db = load_(); if (db) return db;
  if (!env.bootPass || env.bootPass.length < 8 || !/^\d{6}$/.test(env.bootPin || '')) throw new Error('Set BOOT_PASS (min 8) dan BOOT_PIN (6 digit) di Script Properties.');
  db = Core.seed(env, SEED); saveAll_(db); return db;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Jalankan SEKALI dari editor Apps Script: membuat Sheet, APP_SECRET, dan seed data. */
function setup() {
  var p = props_();
  if (!p.getProperty('APP_SECRET')) p.setProperty('APP_SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!p.getProperty('BOOT_PASS')) p.setProperty('BOOT_PASS', 'Owner123');
  if (!p.getProperty('BOOT_PIN')) p.setProperty('BOOT_PIN', '888888');
  if (!p.getProperty('DEMO_OWNER_PASS')) p.setProperty('DEMO_OWNER_PASS', 'Owner123');
  if (!p.getProperty('DEMO_OWNER_PIN')) p.setProperty('DEMO_OWNER_PIN', '888888');
  if (!p.getProperty('DEMO_ADMIN_PASS')) p.setProperty('DEMO_ADMIN_PASS', 'Admin123');
  if (!p.getProperty('DEMO_ADMIN_PIN')) p.setProperty('DEMO_ADMIN_PIN', '777777');
  if (!p.getProperty('DEMO_DRIVER_PASS')) p.setProperty('DEMO_DRIVER_PASS', 'Demo1234');
  if (!p.getProperty('DEMO_DRIVER_PIN')) p.setProperty('DEMO_DRIVER_PIN', '123456');
  ensureDb_(env_());
  Logger.log('Spreadsheet DB: ' + ss_().getUrl());
}

function doPost(e) {
  var lock = LockService.getScriptLock(), res;
  try {
    lock.waitLock(20000);
    var raw = e.postData && e.postData.contents ? e.postData.contents : '';
    if (!raw || raw.length > 1048576) throw new Error('Ukuran permintaan tidak valid');
    var req = JSON.parse(raw);
    var allowed = ['ping','public.drivers','login','login.driver','db.get','db.sync','user.setcred','audit.list'];
    if (allowed.indexOf(String(req.action || '')) < 0) throw new Error('Aksi tidak dikenal');
    var env = env_(), db = ensureDb_(env), out = Core.exec(db, req, env);
    if (out.res.needAudit) out.res.data = auditList_();
    if (out.changed.length || out.audit.length) persist_(out, env.now);
    res = out.res;
  } catch (err) { res = { ok: false, error: String(err.message || err) }; }
  finally { try { lock.releaseLock(); } catch (x) {} }
  return json_(res);
}

function doGet(e) {
  if (e && e.parameter && e.parameter.api) return json_({ ok: true, app: 'SawitSync' });
  var t = HtmlService.createTemplateFromFile('index'); t.url = ScriptApp.getService().getUrl();
  return t.evaluate().setTitle('SawitSync').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
