/* SawitSync — adapter frontend ⇄ backend (Vercel /api/rpc atau Google Apps Script /exec).
   Mengganti localStorage dengan server: login, sinkronisasi perubahan (diff), dan sesi. */
(function () {
  'use strict';
  var C = window.SAWITSYNC_CONFIG || {};
  var BASE = window.SAWITSYNC_API || C.API_BASE || '';
  var KEYS = { ritasi: 'noRitasi', mitra: 'id', armada: 'kode', mutasiRekening: 'idMutasi', operasionalLain: 'noTrx', users: 'id' };
  var token = null, snap = null, queue = Promise.resolve(), drivers = [];
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function ss(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); return v == null ? null : v; } catch (e) { return null; } }
  function sg(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  function call(action, data) {
    return fetch(BASE, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: token, data: data || {} }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) { var e = new Error(j.error || 'Terjadi kesalahan'); e.code = j.code; throw e; }
        return j.data;
      });
  }
  function expired(e) { if (e && e.code === 401 && token) { showToast(e.message, 'error'); setTimeout(window.logout, 800); return true; } return false; }

  if (!BASE) { console.warn('SawitSync: API_BASE kosong — frontend berjalan tanpa backend (data lokal).'); return; }

  function diff() {
    var up = {}, n = 0;
    Object.keys(KEYS).forEach(function (c) {
      var k = KEYS[c], old = {};
      (snap[c] || []).forEach(function (x) { old[x[k]] = JSON.stringify(x); });
      var l = db[c].filter(function (x) { return old[x[k]] !== JSON.stringify(x); });
      if (l.length) { up[c] = l; n++; }
    });
    if (JSON.stringify(db.config) !== JSON.stringify(snap.config)) { up.config = [db.config]; n++; }
    return n ? up : null;
  }
  function adopt(v) { db = v; snap = clone(v); }
  function refresh() { if (currentUser) { buildNavigationMenu(); renderWorkspace(); } }

  window.saveDatabase = function () {
    if (!token || !snap) return;
    queue = queue.then(function () {
      var ch = diff(); if (!ch) return;
      return call('db.sync', { upsert: ch }).then(function (v) { adopt(v); refresh(); });
    }).catch(function (e) {
      if (expired(e)) return;
      showToast('Gagal sinkron: ' + e.message, 'error');
      return call('db.get').then(function (v) { adopt(v); refresh(); }).catch(function () {});
    });
  };

  function start(r) {
    token = ss('ss_t', r.token); ss('ss_u', JSON.stringify(r.user)); adopt(r.db);
    isIsolatedDriverMode = r.user.role === 'driver';
    enterAppSession(r.user); credButton();
  }
  function fail(e) { showToast(e.message || 'Login gagal', 'error'); }

  window.handleStandardLogin = function (e) {
    e.preventDefault();
    call('login', { username: document.getElementById('login-username').value, password: document.getElementById('login-password').value, pin: document.getElementById('login-pin').value }).then(start).catch(fail);
  };
  window.handleDriverLinkLogin = function (e) {
    e.preventDefault();
    call('login.driver', { userId: document.getElementById('driverlink-select').value, pin: document.getElementById('driverlink-pin').value }).then(start).catch(fail);
  };
  window.populateDriverLinkSelect = function () {
    var s = document.getElementById('driverlink-select'); if (!s) return;
    s.innerHTML = drivers.map(function (u) { return '<option value="' + u.id + '">' + u.nama + ' — ' + u.label + '</option>'; }).join('');
  };
  window.initAuthFromUrl = function () {
    token = sg('ss_t');
    if (token && sg('ss_u')) {
      call('db.get').then(function (v) { adopt(v); var u = JSON.parse(sg('ss_u')); isIsolatedDriverMode = u.role === 'driver'; enterAppSession(u); credButton(); }).catch(function () { token = null; ss('ss_t'); ss('ss_u'); });
    }
    call('public.drivers').then(function (l) {
      drivers = l; window.populateDriverLinkSelect();
      var p = new URLSearchParams(location.search).get('driver');
      var m = p && l.filter(function (x) { return String(x.driverId).toLowerCase() === p.toLowerCase(); })[0];
      if (m) { switchAuthMode('driverlink'); document.getElementById('driverlink-select').value = m.id; document.getElementById('driverlink-hint').innerHTML = 'Link terdeteksi: <strong>' + m.nama + '</strong> (' + m.driverId + '). Masukkan PIN Anda.'; }
    }).catch(function (e) { showToast('Backend tidak terhubung: ' + e.message, 'error'); });
  };
  window.fillDemoLogin = function () { showToast('Gunakan kredensial dari administrator koperasi.', 'info'); };
  window.resetDemoData = function () { showToast('Reset data dinonaktifkan pada mode server.', 'info'); };
  window.logout = function () { token = null; ss('ss_t'); ss('ss_u'); location.reload(); };

  function credButton() {
    if (document.getElementById('ss-cred-btn')) return;
    var b = document.createElement('button'); b.id = 'ss-cred-btn'; b.textContent = '🔑 Ganti Password/PIN';
    b.className = 'no-print fixed bottom-4 right-4 z-30 px-3 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold shadow-lg';
    b.onclick = function () {
      openModal('Ganti Password / PIN',
        '<form id="ss-cred" class="space-y-3"><input id="ss-cur" type="password" maxlength="6" inputmode="numeric" placeholder="PIN lama (6 digit)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" required />' +
        '<input id="ss-pw" type="password" minlength="8" placeholder="Password baru (min 8, kosongkan jika tidak diubah)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />' +
        '<input id="ss-pn" type="password" maxlength="6" inputmode="numeric" placeholder="PIN baru 6 digit (opsional)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />' +
        '<button class="w-full px-4 py-2.5 rounded-xl bg-forest-700 text-white text-sm font-bold">Simpan</button></form>');
      document.getElementById('ss-cred').onsubmit = function (e) {
        e.preventDefault();
        call('user.setcred', { current: document.getElementById('ss-cur').value, password: document.getElementById('ss-pw').value, pin: document.getElementById('ss-pn').value })
          .then(function () { closeModal(); showToast('Kredensial diperbarui.', 'success'); }).catch(function (x) { showToast(x.message, 'error'); });
      };
    };
    document.body.appendChild(b);
  }
  window.SawitAPI = { call: call, audit: function () { return call('audit.list'); }, setCredFor: function (userId, password, pin) { return call('user.setcred', { userId: userId, password: password, pin: pin }); } };
})();
