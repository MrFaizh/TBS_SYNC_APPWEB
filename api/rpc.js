/* Vercel Serverless Function — endpoint RPC tunggal: POST /api/rpc  {action, token, data} */
const crypto = require('crypto');
const Core = require('../lib/core');
const store = require('../lib/store');
const seedDb = require('../lib/seed.json');

const platform = {
  hmac: (s, k) => crypto.createHmac('sha256', k).update(s).digest('hex'),
  rand: () => crypto.randomBytes(16).toString('hex'),
  b64: (s) => Buffer.from(s, 'utf8').toString('base64url'),
  unb64: (s) => Buffer.from(s, 'base64url').toString('utf8'),
};
const ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const IS_PRODUCTION = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';

function cors(req, res) {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) res.setHeader('Access-Control-Allow-Origin', o);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
}

module.exports = async (req, res) => {
  cors(req, res);
  const origin = req.headers.origin;
  if (IS_PRODUCTION && origin && !ORIGINS.includes(origin)) return res.status(403).json({ ok: false, error: 'Origin tidak diizinkan' });
  if (IS_PRODUCTION && !store.persistent) return res.status(503).json({ ok: false, error: 'Database persisten belum dikonfigurasi' });
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ ok: true, app: 'SawitSync', persistent: store.persistent });
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 32) return res.status(500).json({ ok: false, error: 'APP_SECRET belum diset (min 32 karakter)' });
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch (e) { return res.status(400).json({ ok: false, error: 'JSON tidak valid' }); }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'Body kosong' });
  const demoCred = {
    owner: { pass: process.env.DEMO_OWNER_PASS, pin: process.env.DEMO_OWNER_PIN },
    admin: { pass: process.env.DEMO_ADMIN_PASS, pin: process.env.DEMO_ADMIN_PIN },
    driver: { pass: process.env.DEMO_DRIVER_PASS, pin: process.env.DEMO_DRIVER_PIN },
  };
  const env = { secret, now: Date.now(), p: platform, bootPass: process.env.BOOT_PASS, bootPin: process.env.BOOT_PIN, demoCred };
  try {
    const out = await store.withLock(async () => {
      let db = await store.load();
      if (!db) {
        if (!env.bootPass || env.bootPass.length < 8 || !/^\d{6}$/.test(env.bootPin || '')) throw Object.assign(new Error('Set BOOT_PASS (min 8) dan BOOT_PIN (6 digit) untuk inisialisasi'), { code: 500 });
        db = Core.seed(env, seedDb); await store.save(db, [{ ts: env.now, a: 'seed' }]);
      }
      const o = Core.exec(db, body, env);
      if (o.res.needAudit) o.res.data = await store.audit();
      if (o.changed.length || o.audit.length) await store.save(db, o.audit);
      return o;
    });
    return res.status(out.res.ok ? 200 : out.res.code || 400).json(out.res);
  } catch (e) { return res.status(e.code || 500).json({ ok: false, error: e.message }); }
};
