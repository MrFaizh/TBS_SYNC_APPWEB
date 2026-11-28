const assert = require('assert'); const crypto = require('crypto'); const Core = require('../lib/core'); const seedDb = require('../lib/seed.json');
const p = { hmac: (s, k) => crypto.createHmac('sha256', k).update(s).digest('hex'), rand: () => crypto.randomBytes(8).toString('hex'), b64: s => Buffer.from(s).toString('base64url'), unb64: s => Buffer.from(s, 'base64url').toString() };
const demoCred = {
  owner: { pass: 'Owner123', pin: '888888' },
  admin: { pass: 'Admin123', pin: '777777' },
  driver: { pass: 'Demo1234', pin: '123456' },
};
const env = () => ({ secret: 'x'.repeat(40), now: Date.now(), p, bootPass: 'Rahasia123', bootPin: '123456', demoCred });
const db = Core.seed(env(), seedDb), call = (a, d, t) => Core.exec(db, { action: a, data: d, token: t }, env());
const L = (u, pin) => {
  const pass = u === 'owner' ? demoCred.owner.pass : u === 'admin' ? demoCred.admin.pass : demoCred.driver.pass;
  return call('login', { username: u, password: pass, pin }).res;
};
const owner = L('owner', '888888'); assert(owner.ok && !JSON.stringify(owner.data.db).includes('Hash'));
assert(!L('owner', '000000').ok); const drv = call('login', { username: 'dedi.drv', password: demoCred.driver.pass, pin: '123456' }).res; assert(drv.ok);
assert(drv.data.db.ritasi.every(r => r.driverId === 'DRV-01') && drv.data.db.mutasiRekening.length === 0);
const base = { tanggal: '2026-11-28', noNotaPks: 'wb-777', pksTujuan: 'PKS A', mitraId: 'MTR-001', grade: 'Grade A', brutoKg: 12000, tarraKg: 4000, potonganPct: 3, driverId: 'DRV-01', hargaPks: 1 };
let r = call('db.sync', { upsert: { ritasi: [base] } }, drv.data.token).res; assert(r.ok, r.error);
const mine = r.data.ritasi[0]; assert.strictEqual(mine.hargaPks, db.config.hargaPksDefault); assert.strictEqual(mine.statusValidasi, Core.STATUS.PD);
assert(!call('db.sync', { upsert: { ritasi: [{ ...base, noRitasi: 'X' }] } }, drv.data.token).res.ok, 'tiket ganda harus ditolak');
assert(!call('db.sync', { upsert: { ritasi: [{ noRitasi: mine.noRitasi, statusValidasi: Core.STATUS.OK }] } }, drv.data.token).res.ok, 'driver tidak boleh validasi');
assert(!call('db.sync', { upsert: { mitra: [{}] } }, drv.data.token).res.ok);
const adm = call('login', { username: 'admin', password: demoCred.admin.pass, pin: '777777' }).res;
r = call('db.sync', { upsert: { ritasi: [{ noRitasi: mine.noRitasi, statusValidasi: Core.STATUS.OK }] } }, adm.data.token).res; assert(r.ok, r.error);
const v = r.data.ritasi.find(x => x.noRitasi === mine.noRitasi); assert(v.noVoucherSah.startsWith('VCH-') && v.hasilHitung.nettoPksKg === 7760);
assert(!call('db.sync', { upsert: { ritasi: [{ noRitasi: mine.noRitasi, statusValidasi: Core.STATUS.REJ }] } }, adm.data.token).res.ok, 'terkunci');
assert(!call('db.get', {}, 'palsu.token').res.ok); for (let i = 0; i < 5; i++) L('admin', '999999'); assert.strictEqual(L('admin', '777777').code, 429);
console.log('SMOKE OK — ritasi', mine.noRitasi, 'voucher', v.noVoucherSah);
