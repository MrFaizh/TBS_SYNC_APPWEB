/* SawitSync Core — mesin inti sinkron & platform-agnostik (Node/Vercel + Google Apps Script).
   Tanpa I/O: exec(db, req, env) memutasi db di memori dan mengembalikan {res, changed, audit}.
   env = { secret, now, p:{hmac(str,key)->hex, rand()->hex, b64(str), unb64(str)} } */
var Core = (function () {
  'use strict';
  var S = { OK: 'VALIDATED - SAH BAYAR', PD: 'PENDING VERIFIKASI NOTA', REJ: 'DITOLAK / REVISI NOTA' };
  var KEYS = { ritasi: 'noRitasi', mitra: 'id', armada: 'kode', mutasiRekening: 'idMutasi', operasionalLain: 'noTrx', users: 'id' };
  var WRITE = { owner: ['ritasi', 'mitra', 'armada', 'mutasiRekening', 'operasionalLain', 'users', 'config'], admin: ['ritasi', 'mitra', 'mutasiRekening', 'operasionalLain'], driver: ['ritasi'] };
  var F = {
    ritasi: 'tanggal noSuratJalan noNotaPks pksTujuan mitraId grade brutoKg tarraKg potonganPct fotoNotaUrl catatanDriver',
    mitra: 'id nama kategori npwp statusPkp noHp bank noRek lokasi gps skemaBayar marginRpKg',
    armada: 'kode plat jenis kepemilikan driverId namaSupir nikSupir noHp bankSupir rekSupir skemaOngkos tarifOngkos objekPph',
    mutasiRekening: 'idMutasi tanggal bank jenis uraian refDokumen nominal statusRekonsiliasi',
    operasionalLain: 'noTrx tanggal uraian jenisPajak nilaiBruto ppnMasukan potonganPph akunBeban'
  };
  var MAXLOGIN = 5, LOCKMS = 15 * 60 * 1000, TTL = 12 * 3600 * 1000;

  function err(m, c) { var e = new Error(m); e.code = c || 400; throw e; }
  function rnd(n) { return Math.round(n); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function str(v, max, label, req) {
    v = v == null ? '' : String(v).trim();
    if (req && !v) err(label + ' wajib diisi');
    if (v.length > (max || 200)) err(label + ' terlalu panjang');
    return v;
  }
  function num(v, min, max, label) { v = Number(v); if (!isFinite(v) || v < min || v > max) err(label + ' tidak valid'); return v; }
  function oneOf(v, list, label) { if (list.indexOf(v) < 0) err(label + ' tidak dikenal'); return v; }
  function pick(rec, fields) { var o = {}; fields.split(' ').forEach(function (k) { if (rec[k] !== undefined) o[k] = rec[k]; }); return o; }
  function iso(ms) { return new Date(ms).toISOString().slice(0, 16).replace('T', ' '); }
  function find(arr, k, v) { for (var i = 0; i < arr.length; i++) if (arr[i][k] === v) return arr[i]; return null; }
  function yr(env) { return new Date(env.now).getUTCFullYear(); }

  /* ---------- PAJAK ---------- */
  // mode '04' = DPP Nilai Lain 11/12 x 12% | 'BT' = Besaran Tertentu 1,1% | 'BB' = dibebaskan/tidak terutang
  function ppn(h, mode) {
    if (mode === 'BT') return { dpp: rnd(h), ppn: rnd(h * 0.011), credit: false };
    if (mode === 'BB') return { dpp: rnd(h * 11 / 12), ppn: 0, credit: false };
    var d = rnd(h * 11 / 12); return { dpp: d, ppn: rnd(d * 0.12), credit: true };
  }
  function metrics(db, r) {
    var cfg = db.config, mode = cfg.ppnMode || '04';
    var m = find(db.mitra, 'id', r.mitraId), a = find(db.armada, 'kode', r.kodeArmada);
    if (!m) err('Mitra tidak ditemukan'); if (!a) err('Armada tidak ditemukan');
    var sebelum = Math.max(0, Number(r.brutoKg) - Number(r.tarraKg));
    var potKg = rnd(sebelum * Number(r.potonganPct) / 100), netto = sebelum - potKg;
    var harga = Number(r.hargaPks) || cfg.hargaPksDefault;
    var jual = rnd(netto * harga), pk = ppn(jual, mode), pph22 = rnd(jual * (cfg.tarifPph22 || 0.0025));
    var hb = Math.max(0, harga - Number(m.marginRpKg)), beli = rnd(netto * hb);
    var pm = m.statusPkp === 'PKP' ? ppn(beli, '04') : { dpp: 0, ppn: 0 };
    var rit = a.skemaOngkos === 'Per_Kg' ? rnd(netto * Number(a.tarifOngkos)) : Number(a.tarifOngkos);
    var pphAng = a.objekPph === 'PPh23_Sewa' ? rnd(rit * (cfg.tarifPph23 || 0.02)) : (rit > 450000 ? rnd(rit * 0.005) : 0);
    return {
      nettoPksKg: netto, potonganKg: potKg, hargaPks: harga, nilaiJualBruto: jual, dppKeluaran: pk.dpp, ppnKeluaran: pk.ppn, ppnMode: mode,
      pph22DipungutPks: pph22, tagihanNettoPks: jual + pk.ppn - pph22, hargaBeliMitra: hb, nilaiBeliBruto: beli,
      ppnMasukan: mode === '04' ? pm.ppn : 0, totalBayarMitra: beli + pm.ppn, ongkosRitasiBruto: rit, pphAngkutan: pphAng,
      ongkosRitasiNetto: rit - pphAng, marginKotor: jual - beli - rit
    };
  }

  /* ---------- AUTH ---------- */
  function hs(env, u, secret, kind) { return env.p.hmac(kind + ':' + u.salt + ':' + secret, env.secret); }
  function eq(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var d = 0; for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
  function setCred(env, u, pass, pin) {
    u.salt = u.salt || env.p.rand();
    if (pass != null && pass !== '') { if (String(pass).length < 8) err('Password minimal 8 karakter'); u.passHash = hs(env, u, String(pass), 'pw'); }
    if (pin != null && pin !== '') { if (!/^\d{6}$/.test(String(pin))) err('PIN harus 6 digit angka'); u.pinHash = hs(env, u, String(pin), 'pin'); }
    delete u.password; delete u.pin;
  }
  function sign(env, u) {
    var b = env.p.b64(JSON.stringify({ u: u.id, e: env.now + TTL }));
    return b + '.' + env.p.hmac(b, env.secret);
  }
  function auth(env, db, token) {
    var t = String(token || '').split('.');
    if (t.length !== 2 || !eq(env.p.hmac(t[0], env.secret), t[1])) err('Sesi tidak valid, silakan login ulang', 401);
    var o = JSON.parse(env.p.unb64(t[0]));
    if (o.e < env.now) err('Sesi berakhir, silakan login ulang', 401);
    var u = find(db.users, 'id', o.u); if (!u || u.disabled) err('Pengguna tidak aktif', 401);
    return u;
  }
  function pubUser(u) { return { id: u.id, username: u.username, nama: u.nama, role: u.role, jabatan: u.jabatan, driverId: u.driverId || null, password: '', pin: '' }; }
  function attempt(env, u, ok, out) {
    if (u.lockUntil && u.lockUntil > env.now) err('Akun terkunci sementara, coba lagi nanti', 429);
    if (!ok) {
      u.fail = (u.fail || 0) + 1; if (u.fail >= MAXLOGIN) { u.lockUntil = env.now + LOCKMS; u.fail = 0; }
      out.persistFail = true; out.changed.push({ col: 'users', key: u.id, rec: u }); out.audit.push({ ts: env.now, u: u.id, a: 'login.gagal' });
      err('Kredensial salah', 401);
    }
    u.fail = 0; u.lockUntil = 0; out.changed.push({ col: 'users', key: u.id, rec: u }); out.audit.push({ ts: env.now, u: u.id, a: 'login.ok' });
  }

  /* ---------- VIEW PER ROLE (minimisasi data) ---------- */
  function view(db, u) {
    var v = clone(db); delete v.meta;
    v.users = db.users.map(pubUser);
    if (u.role === 'driver') {
      v.users = v.users.filter(function (x) { return x.id === u.id; });
      v.ritasi = v.ritasi.filter(function (r) { return r.driverId === u.driverId; });
      v.armada = v.armada.filter(function (a) { return a.driverId === u.driverId; });
      v.mutasiRekening = []; v.operasionalLain = [];
      v.mitra = v.mitra.map(function (m) { return { id: m.id, nama: m.nama, kategori: m.kategori, statusPkp: m.statusPkp, lokasi: m.lokasi, marginRpKg: 0 }; });
    }
    return v;
  }

  /* ---------- UPSERT PER KOLEKSI ---------- */
  function seq(db, name) { db.meta.seq[name] = (db.meta.seq[name] || 0) + 1; return db.meta.seq[name]; }
  function pad(n, w) { return String(Math.pow(10, w) + n).slice(1); }
  function checkRitasi(db, n, selfKey) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(n.tanggal || '')) err('Tanggal tidak valid');
    if (!find(db.mitra, 'id', n.mitraId)) err('Mitra tidak ditemukan');
    n.brutoKg = num(n.brutoKg, 1, 100000, 'Bruto'); n.tarraKg = num(n.tarraKg, 0, 100000, 'Tarra');
    if (n.tarraKg >= n.brutoKg) err('Tarra harus lebih kecil dari bruto');
    n.potonganPct = num(n.potonganPct, 0, 30, 'Potongan %');
    n.noNotaPks = str(n.noNotaPks, 40, 'Nomor tiket PKS', true).toUpperCase();
    db.ritasi.forEach(function (x) { if (x.noNotaPks === n.noNotaPks && x.noRitasi !== selfKey && x.statusValidasi !== S.REJ) err('Nomor tiket PKS ganda: ' + n.noNotaPks, 409); });
    n.pksTujuan = str(n.pksTujuan, 120, 'PKS tujuan', true); n.grade = str(n.grade, 40, 'Grade', true);
    n.noSuratJalan = str(n.noSuratJalan, 40); n.catatanDriver = str(n.catatanDriver, 300);
    n.fotoNotaUrl = str(n.fotoNotaUrl, 45000, 'Foto nota');
  }
  function upRitasi(db, u, env, rec, out) {
    var ex = find(db.ritasi, 'noRitasi', String(rec.noRitasi || '')), key, n;
    if (u.role === 'driver') {
      if (rec.driverId !== u.driverId) err('Ritasi bukan milik driver ini', 403);
      if (ex && ex.driverId !== u.driverId) err('Akses ditolak', 403);
      if (ex && ex.statusValidasi === S.OK) err('Ritasi sudah disahkan dan terkunci', 409);
      var a = find(db.armada, 'driverId', u.driverId); if (!a) err('Armada driver belum terdaftar');
      n = pick(rec, F.ritasi); checkRitasi(db, n, ex && ex.noRitasi);
      n.kodeArmada = a.kode; n.driverId = u.driverId; n.hargaPks = db.config.hargaPksDefault; n.statusValidasi = S.PD;
      n.validator = '-'; n.tglValidasi = '-'; n.noVoucherSah = '-'; n.catatanAdmin = 'Menunggu verifikasi Admin Officer.';
      n.noRitasi = ex ? ex.noRitasi : 'RIT-' + yr(env) + '-' + pad(seq(db, 'rit'), 3);
      if (ex) db.ritasi[db.ritasi.indexOf(ex)] = n; else db.ritasi.unshift(n);
      key = n.noRitasi; out.changed.push({ col: 'ritasi', key: key, rec: n });
    } else {
      if (!ex) err('Ritasi tidak ditemukan', 404);
      if (ex.statusValidasi === S.OK) err('Ritasi sudah disahkan dan terkunci', 409);
      var to = rec.statusValidasi;
      if (to === S.OK) {
        checkRitasi(db, ex, ex.noRitasi); var m = metrics(db, ex);
        ex.statusValidasi = S.OK; ex.validator = u.nama; ex.validatorId = u.id; ex.tglValidasi = iso(env.now);
        ex.noVoucherSah = 'VCH-' + yr(env) + '-' + pad(seq(db, 'vch'), 4);
        ex.catatanAdmin = str(rec.catatanAdmin, 300) || 'Terverifikasi Admin Officer. Sah untuk pembayaran & pelaporan Coretax.';
        ex.hasilHitung = m; // snapshot terkunci untuk jejak audit KAP
      } else if (to === S.REJ) {
        ex.statusValidasi = S.REJ; ex.validator = u.nama; ex.validatorId = u.id; ex.tglValidasi = iso(env.now);
        ex.catatanAdmin = str(rec.catatanAdmin, 300) || 'Ditolak Admin: data nota perlu diperbaiki.';
      } else err('Transisi status tidak diizinkan');
      key = ex.noRitasi; out.changed.push({ col: 'ritasi', key: key, rec: ex });
    }
    out.audit.push({ ts: env.now, u: u.id, a: 'ritasi', k: key, s: find(db.ritasi, 'noRitasi', key).statusValidasi });
  }
  function upGeneric(db, u, env, col, rec, out) {
    var kf = KEYS[col], ex = find(db[col], kf, String(rec[kf] || '')), n = pick(rec, F[col]);
    if (col === 'mitra') {
      n.nama = str(n.nama, 120, 'Nama mitra', true); n.npwp = String(n.npwp || '');
      if (!/^\d{16}$/.test(n.npwp)) err('NPWP/NIK harus 16 digit angka');
      oneOf(n.statusPkp, ['PKP', 'Non-PKP'], 'Status PKP'); n.marginRpKg = num(n.marginRpKg, 0, 2000, 'Margin Rp/kg');
      if (!ex) n.id = 'MTR-' + pad(seq(db, 'mtr'), 3);
    } else if (col === 'armada') {
      oneOf(n.skemaOngkos, ['Per_Kg', 'Per_Ritase'], 'Skema ongkos'); n.tarifOngkos = num(n.tarifOngkos, 0, 50000000, 'Tarif');
      oneOf(n.objekPph, ['PPh21_Supir', 'PPh23_Sewa', 'Non_Objek'], 'Objek PPh'); n.kode = str(n.kode, 20, 'Kode armada', true);
    } else if (col === 'mutasiRekening') {
      n.nominal = num(n.nominal, 1, 1e13, 'Nominal'); oneOf(n.jenis, ['KREDIT (MASUK)', 'DEBIT (KELUAR)'], 'Jenis');
      oneOf(n.statusRekonsiliasi, ['RECONCILED', 'UNMATCHED'], 'Status rekonsiliasi'); n.uraian = str(n.uraian, 300, 'Uraian', true);
      if (!ex) n.idMutasi = 'MUT-' + yr(env) + '-' + pad(seq(db, 'mut'), 3);
    } else if (col === 'operasionalLain') {
      n.nilaiBruto = num(n.nilaiBruto, 0, 1e13, 'Nilai bruto'); n.ppnMasukan = num(n.ppnMasukan || 0, 0, 1e13, 'PPN masukan');
      n.potonganPph = num(n.potonganPph || 0, 0, 1e13, 'Potongan PPh'); n.uraian = str(n.uraian, 300, 'Uraian', true);
      if (!ex) n.noTrx = 'OPX-' + yr(env) + '-' + pad(seq(db, 'opx'), 3);
    }
    var key = n[kf]; if (!key) err('Kunci data kosong');
    if (ex) db[col][db[col].indexOf(ex)] = Object.assign({}, ex, n); else db[col].unshift(n);
    out.changed.push({ col: col, key: key, rec: find(db[col], kf, key) }); out.audit.push({ ts: env.now, u: u.id, a: col, k: key });
  }
  function upUser(db, u, env, rec, out) {
    var ex = find(db.users, 'id', String(rec.id || '')), n = ex || { id: 'USR-' + env.p.rand().slice(0, 8).toUpperCase(), salt: null };
    n.username = str(rec.username, 40, 'Username', true).toLowerCase(); n.nama = str(rec.nama, 120, 'Nama', true);
    n.role = oneOf(rec.role, ['owner', 'admin', 'driver'], 'Role'); n.jabatan = str(rec.jabatan, 120); n.driverId = rec.driverId || null; n.disabled = !!rec.disabled;
    db.users.forEach(function (x) { if (x.username === n.username && x.id !== n.id) err('Username sudah dipakai', 409); });
    if (!ex && !(rec.password && rec.pin)) err('Password dan PIN wajib untuk pengguna baru');
    setCred(env, n, rec.password, rec.pin);
    if (!ex) db.users.push(n);
    out.changed.push({ col: 'users', key: n.id, rec: n }); out.audit.push({ ts: env.now, u: u.id, a: 'users', k: n.id });
  }
  function upConfig(db, u, env, rec, out) {
    var c = db.config;
    if (rec.ppnMode !== undefined) c.ppnMode = oneOf(rec.ppnMode, ['04', 'BT', 'BB'], 'Mode PPN');
    if (rec.hargaPksDefault !== undefined) c.hargaPksDefault = num(rec.hargaPksDefault, 1, 100000, 'Harga PKS');
    ['namaKoperasi', 'npwpKoperasi'].forEach(function (k) { if (rec[k] !== undefined) c[k] = str(rec[k], 150, k, true); });
    out.changed.push({ col: 'config', key: 'config', rec: c }); out.audit.push({ ts: env.now, u: u.id, a: 'config' });
  }
  function sync(db, u, env, ch, out) {
    var up = (ch && ch.upsert) || {}, del = (ch && ch.remove) || {};
    Object.keys(up).forEach(function (col) {
      if (WRITE[u.role].indexOf(col) < 0) err('Akses ditolak untuk data ' + col, 403);
      var list = up[col]; if (!Array.isArray(list) || list.length > 200) err('Format perubahan tidak valid');
      list.forEach(function (rec) {
        if (col === 'ritasi') upRitasi(db, u, env, rec, out);
        else if (col === 'users') upUser(db, u, env, rec, out);
        else if (col === 'config') upConfig(db, u, env, rec, out);
        else upGeneric(db, u, env, col, rec, out);
      });
    });
    Object.keys(del).forEach(function (col) {
      if (u.role !== 'owner' || !KEYS[col]) err('Hapus data hanya untuk Owner', 403);
      del[col].forEach(function (k) {
        var x = find(db[col], KEYS[col], k); if (!x) return;
        if (col === 'ritasi' && x.statusValidasi === S.OK) err('Ritasi tersahkan tidak boleh dihapus', 409);
        if (col === 'users' && x.id === u.id) err('Tidak dapat menghapus akun sendiri', 409);
        db[col].splice(db[col].indexOf(x), 1); out.changed.push({ col: col, key: k, rec: null }); out.audit.push({ ts: env.now, u: u.id, a: 'hapus', c: col, k: k });
      });
    });
    if (out.changed.length) out.changed.push({ col: 'meta', key: 'seq', rec: db.meta });
  }

  /* ---------- SEED ---------- */
  function seed(env, seedDb) {
    var db = clone(seedDb);
    var demo = env.demoCred || {};
    db.users.forEach(function (u) {
      var cred = demo[u.username] || (u.role === 'driver' ? demo.driver : null);
      setCred(env, u, u.password || (cred && cred.pass) || env.bootPass, u.pin || (cred && cred.pin) || env.bootPin);
    });
    db.config.ppnMode = db.config.ppnMode || '04';
    var n = 0; db.ritasi.forEach(function (r) { if (r.statusValidasi === S.OK) n++; });
    db.meta = { ver: 1, seq: { rit: db.ritasi.length, vch: n, mtr: db.mitra.length, mut: db.mutasiRekening.length, opx: db.operasionalLain.length } };
    return db;
  }

  /* ---------- ROUTER ---------- */
  function exec(db, req, env) {
    var out = { res: null, changed: [], audit: [] };
    try {
      var a = String(req.action || ''), d = req.data || {};
      if (a === 'ping') out.res = { ok: true, data: { app: 'SawitSync', ver: 1 } };
      else if (a === 'public.drivers') {
        out.res = { ok: true, data: db.users.filter(function (u) { return u.role === 'driver' && !u.disabled; }).map(function (u) {
          var ar = find(db.armada, 'driverId', u.driverId); return { id: u.id, nama: u.nama, driverId: u.driverId, label: ar ? ar.plat + ' (' + ar.kode + ')' : u.driverId }; }) };
      } else if (a === 'login') {
        var u = db.users.filter(function (x) { return x.username === String(d.username || '').trim().toLowerCase(); })[0];
        if (!u) err('Kredensial salah', 401);
        attempt(env, u, eq(hs(env, u, String(d.password || ''), 'pw'), u.passHash) && eq(hs(env, u, String(d.pin || ''), 'pin'), u.pinHash), out);
        out.res = { ok: true, data: { token: sign(env, u), user: pubUser(u), db: view(db, u) } };
      } else if (a === 'login.driver') {
        var dv = find(db.users, 'id', String(d.userId || ''));
        if (!dv || dv.role !== 'driver') err('Kredensial salah', 401);
        attempt(env, dv, eq(hs(env, dv, String(d.pin || ''), 'pin'), dv.pinHash), out);
        out.res = { ok: true, data: { token: sign(env, dv), user: pubUser(dv), db: view(db, dv) } };
      } else {
        var me = auth(env, db, req.token);
        if (a === 'db.get') out.res = { ok: true, data: view(db, me) };
        else if (a === 'db.sync') { sync(db, me, env, d, out); out.res = { ok: true, data: view(db, me) }; }
        else if (a === 'user.setcred') {
          var tg = find(db.users, 'id', String(d.userId || me.id));
          if (!tg) err('Pengguna tidak ditemukan', 404);
          if (me.role !== 'owner') { if (tg.id !== me.id) err('Akses ditolak', 403); if (!eq(hs(env, me, String(d.current || ''), 'pin'), me.pinHash)) err('PIN lama salah', 401); }
          if (!d.password && !d.pin) err('Isi password dan/atau PIN baru');
          setCred(env, tg, d.password, d.pin); out.changed.push({ col: 'users', key: tg.id, rec: tg }); out.audit.push({ ts: env.now, u: me.id, a: 'setcred', k: tg.id });
          out.res = { ok: true, data: { done: true } };
        }
        else if (a === 'audit.list') { if (me.role === 'driver') err('Akses ditolak', 403); out.res = { ok: true, data: null, needAudit: true }; }
        else err('Aksi tidak dikenal', 404);
      }
    } catch (e) {
      var keep = out.persistFail ? out.changed : [], ka = out.persistFail ? out.audit : [];
      out = { res: { ok: false, error: e.message, code: e.code || 500 }, changed: keep, audit: ka };
    }
    return out;
  }
  return { exec: exec, seed: seed, auth: auth, metrics: metrics, ppn: ppn, STATUS: S, KEYS: KEYS };
})();
if (typeof module !== 'undefined') module.exports = Core;
