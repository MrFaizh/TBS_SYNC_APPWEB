/* Penyimpanan Vercel: Upstash Redis (REST, tanpa dependensi). Fallback memori untuk dev lokal. */
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOK = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const mem = { db: null, audit: [], lock: 0 };
async function cmd(a) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json' }, body: JSON.stringify(a) });
  const j = await r.json(); if (j.error) throw new Error('Store: ' + j.error); return j.result;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
exports.persistent = !!(URL_ && TOK);
exports.load = async () => exports.persistent ? (v => v ? JSON.parse(v) : null)(await cmd(['GET', 'sawitsync:db'])) : mem.db;
exports.save = async (db, audit) => {
  if (!exports.persistent) { mem.db = db; (audit || []).forEach(a => mem.audit.unshift(a)); mem.audit.length = Math.min(mem.audit.length, 1000); return; }
  await cmd(['SET', 'sawitsync:db', JSON.stringify(db)]);
  for (const a of audit || []) await cmd(['LPUSH', 'sawitsync:audit', JSON.stringify(a)]);
  if (audit && audit.length) await cmd(['LTRIM', 'sawitsync:audit', 0, 4999]);
};
exports.audit = async () => exports.persistent ? (await cmd(['LRANGE', 'sawitsync:audit', 0, 199])).map(JSON.parse) : mem.audit.slice(0, 200);
exports.withLock = async (fn) => {
  if (!exports.persistent) return fn();
  let ok = null;
  for (let i = 0; i < 15 && !ok; i++) { ok = await cmd(['SET', 'sawitsync:lock', '1', 'NX', 'PX', 10000]); if (!ok) await sleep(250); }
  if (!ok) throw Object.assign(new Error('Server sibuk, coba lagi'), { code: 503 });
  try { return await fn(); } finally { await cmd(['DEL', 'sawitsync:lock']).catch(() => {}); }
};
