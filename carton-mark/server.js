// Cartonly · 服务端（零依赖 Node）
// 提供静态网页 + 箱规 / 模板的保存接口，数据存在 DATA_DIR/db.json
'use strict';
const fs = require('fs');
const path = require('path');

const PORT = +process.env.PORT || 8080;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const PUBLIC = path.join(__dirname, 'public');
const DB = path.join(DATA_DIR, 'db.json');
const MAX_BODY = 20 * 1024 * 1024; // 模板里可能带 Logo 图片

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(path.join(DATA_DIR, 'backup'), { recursive: true });

const COLLS = ['specs', 'templates', 'modules', 'starters', 'folders'];
const TRASH_DAYS = 90; // 回收站里超过这么多天的自动彻底删除
function emptyTrash() { return Object.fromEntries(COLLS.map((coll) => [coll, {}])); }
function emptyDb() { return { version: 1, ...emptyTrash(), settings: {}, trash: emptyTrash(), updatedAt: Date.now() }; }
let db = emptyDb();
try {
  db = Object.assign(emptyDb(), JSON.parse(fs.readFileSync(DB, 'utf8')));
  db.trash = Object.assign(emptyTrash(), db.trash);
} catch (e) {
  if (e.code !== 'ENOENT') {
    // 数据文件读不出来时绝不覆盖它：停下来，让人处理
    throw new Error(`无法读取数据文件 ${DB}：${e.message}`, { cause: e });
  }
}

// 先写临时文件再改名，写到一半断电也不会坏掉原文件；写失败会把错误返回给网页
let writing = Promise.resolve();
function save() {
  db.updatedAt = Date.now();
  const text = JSON.stringify(db);
  const job = writing.then(async () => {
    const tmp = DB + '.tmp';
    const file = await fs.promises.open(tmp, 'w');
    try {
      await file.writeFile(text, 'utf8');
      await file.sync();
    } finally {
      await file.close();
    }
    await fs.promises.rename(tmp, DB);
  });
  writing = job.catch((e) => console.error('写入失败', e.message));
  return job;
}

// 备份：每天一份（最多 60 份）；每月一份（最近 24 个月）；更新前备份（最近 10 份）；
// 备份文件夹总共超过 100 MB 时，从最旧的开始删
const KEEP = { daily: 60, monthly: 24, preUpdate: 10, maxBytes: 100 * 1024 * 1024 };
function dailyBackup() {
  try {
    if (!fs.existsSync(DB)) return;
    const dir = path.join(DATA_DIR, 'backup');
    const day = new Date().toISOString().slice(0, 10);
    const daily = path.join(dir, `db-${day}.json`);
    if (!fs.existsSync(daily)) fs.copyFileSync(DB, daily);
    const monthly = path.join(dir, `month-${day.slice(0, 7)}.json`);
    if (!fs.existsSync(monthly)) fs.copyFileSync(DB, monthly);
  } catch (e) { console.error('备份失败', e.message); }
  pruneBackups();
}
function pruneBackups() {
  try {
    const dir = path.join(DATA_DIR, 'backup');
    const all = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => {
      const st = fs.statSync(path.join(dir, f));
      return { f, t: st.mtimeMs, size: st.size };
    });
    const gone = new Set();
    const keepNewest = (list, n, byName) => {
      list.sort((a, b) => (byName ? a.f.localeCompare(b.f) : a.t - b.t));
      list.slice(0, Math.max(0, list.length - n)).forEach((x) => gone.add(x.f));
    };
    keepNewest(all.filter((x) => x.f.startsWith('db-')), KEEP.daily, true);
    keepNewest(all.filter((x) => x.f.startsWith('month-')), KEEP.monthly, true);
    keepNewest(all.filter((x) => x.f.startsWith('pre-update-')), KEEP.preUpdate, false);
    // 总量保险：按时间从旧到新删，至少留下最新的一份
    const left = all.filter((x) => !gone.has(x.f)).sort((a, b) => a.t - b.t);
    let total = left.reduce((n, x) => n + x.size, 0);
    while (total > KEEP.maxBytes && left.length > 1) { const x = left.shift(); gone.add(x.f); total -= x.size; }
    gone.forEach((f) => fs.unlinkSync(path.join(dir, f)));
    if (gone.size) console.log(`清理旧备份 ${gone.size} 份`);
  } catch (e) { console.error('清理备份失败', e.message); }
}
pruneBackups();

// 回收站：超过 TRASH_DAYS 天的项目彻底删除（启动时和之后每 6 小时检查一次）
function purgeOldTrash() {
  const limit = Date.now() - TRASH_DAYS * 86400000;
  let n = 0;
  for (const c of COLLS) {
    const t = db.trash[c] || {};
    for (const id of Object.keys(t)) if ((t[id].deletedAt || 0) < limit) { delete t[id]; n++; }
  }
  if (n) { dailyBackup(); save().catch(() => {}); console.log(`回收站自动清除 ${n} 项（超过 ${TRASH_DAYS} 天）`); }
}
purgeOldTrash();
setInterval(purgeOldTrash, 6 * 3600000).unref();

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

function json(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function readBody(body) {
  let size = 0;
  const chunks = [];
  for await (const chunk of body || []) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error('内容太大'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null;
  } catch {
    throw Object.assign(new Error('JSON 格式错误'), { status: 400 });
  }
}

const ID = /^[A-Za-z0-9_-]{1,64}$/;

async function api(method, parts, requestBody) {
  // parts: ['api', coll?, id?]
  const coll = parts[1], id = parts[2];
  if (method === 'GET' && (!coll || coll === 'data')) return json(db);
  if (coll === 'info' && method === 'GET') {
    let dbBytes = 0, backups = 0;
    try { dbBytes = fs.statSync(DB).size; } catch (e) {}
    try { backups = fs.readdirSync(path.join(DATA_DIR, 'backup')).filter((f) => f.endsWith('.json')).length; } catch (e) {}
    return json({ dataDir: process.env.HOST_DATA_DIR || DATA_DIR, dbBytes, backups, updatedAt: db.updatedAt, node: process.version, uptime: Math.round(process.uptime()) });
  }
  if (coll === 'export' && method === 'GET') {
    return new Response(JSON.stringify(db, null, 2), { headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="carton-mark-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    } });
  }
  if (coll === 'import' && method === 'POST') {
    const body = await readBody(requestBody);
    if (!body || typeof body !== 'object') return json({ error: '文件内容不对' }, 400);
    dailyBackup();
    for (const k of COLLS) if (body[k] && typeof body[k] === 'object') Object.assign(db[k], body[k]);
    if (body.settings && typeof body.settings === 'object') Object.assign(db.settings, body.settings);
    await save();
    return json(db);
  }
  if (coll === 'settings' && method === 'PUT') {
    const body = await readBody(requestBody);
    db.settings = Object.assign({}, db.settings, body || {});
    dailyBackup();
    await save();
    return json({ ok: true });
  }
  if (COLLS.includes(coll) && id && ID.test(id)) {
    if (method === 'PUT') {
      const body = await readBody(requestBody);
      if (!body || typeof body !== 'object') return json({ error: '内容为空' }, 400);
      dailyBackup();
      body.id = id; body.updatedAt = Date.now();
      db[coll][id] = body;
      await save();
      return json(body);
    }
    if (method === 'DELETE') {
      if (coll === 'folders' && Object.values(db.templates).some((doc) => doc.folderId === id)) {
        return json({ error: '文件夹里还有唛头' }, 409);
      }
      const deletion = await readBody(requestBody);
      const builtin = deletion?.builtin;
      if (builtin) {
        if (!['starters', 'modules'].includes(coll) || builtin.id !== id || typeof builtin.builtinKey !== 'string' || !builtin.builtinKey) {
          return json({ error: '内置项目不正确' }, 400);
        }
        if (db[coll][id]?.removed) return json({ ok: true });
        const deletedAt = Number.isFinite(deletion.deletedAt) ? Math.min(deletion.deletedAt, Date.now()) : Date.now();
        dailyBackup();
        db.trash[coll][id] = { ...builtin, deletedAt, recoverableBuiltin: true };
        // 永久删除或回收站过期后继续保留编号，防止内置项目重新出现。
        db[coll][id] = { id, builtinKey: builtin.builtinKey, hidden: true, removed: true };
        await save();
        return json({ ok: true });
      }
      // 删除只是移到回收站，可以随时恢复
      dailyBackup();
      if (db[coll][id]) db.trash[coll][id] = Object.assign({}, db[coll][id], { deletedAt: Date.now() });
      delete db[coll][id];
      await save();
      return json({ ok: true });
    }
  }
  // 彻底删除：DELETE api/trash/<集合>/<编号> 删一项；DELETE api/trash/<集合> 清空这一类的回收站
  if (coll === 'trash' && method === 'DELETE' && COLLS.includes(id)) {
    const one = parts[3];
    if (one && !ID.test(one)) return json({ error: '编号不对' }, 400);
    dailyBackup();
    let n = 0;
    if (one) { if (db.trash[id][one]) { delete db.trash[id][one]; n = 1; } }
    else { n = Object.keys(db.trash[id]).length; db.trash[id] = {}; }
    await save();
    return json({ ok: true, removed: n });
  }
  if (coll === 'restore' && method === 'POST' && COLLS.includes(id) && parts[3] && ID.test(parts[3])) {
    const item = db.trash[id][parts[3]];
    if (!item) return json({ error: '回收站里没有这一项' }, 404);
    delete item.deletedAt;
    delete item.recoverableBuiltin;
    item.updatedAt = Date.now();
    db[id][item.id] = item;
    delete db.trash[id][parts[3]];
    await save();
    return json(item);
  }
  return json({ error: '没有这个接口' }, 404);
}

async function serveStatic(method, urlPath) {
  const name = urlPath === '/' || urlPath === '' ? '/index.html' : decodeURIComponent(urlPath);
  const file = path.join(PUBLIC, name);
  const relative = path.relative(PUBLIC, file);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
    return new Response('forbidden', { status: 403 });
  }
  let data;
  try {
    data = await fs.promises.readFile(file);
  } catch {
    return new Response('not found', { status: 404 });
  }
  const ext = path.extname(file);
  return new Response(method === 'HEAD' ? null : data, { headers: {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000' : 'no-cache',
  } });
}

async function handleRequest(method, urlPath, body) {
  try {
    const parts = urlPath.split('/').filter(Boolean);
    if (parts[0] === 'api') return await api(method, parts, body);
    if (method !== 'GET' && method !== 'HEAD') return new Response('method not allowed', { status: 405 });
    return await serveStatic(method, urlPath);
  } catch (e) {
    return json({ error: e.message }, e.status || (e instanceof URIError ? 400 : 500));
  }
}

// 网页版使用 HTTP，桌面版直接调用同一处理函数。
if (require.main === module) {
  const http = require('http');
  const server = http.createServer(async (req, res) => {
    const response = await handleRequest(req.method, req.url.split('?')[0], req.iterator({ destroyOnReturn: false }));
    req.resume();
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
  server.listen(PORT, process.env.HOST || undefined, () => {
    console.log(`Cartonly 已启动：http://${process.env.HOST || '0.0.0.0'}:${server.address().port}  数据目录：${DATA_DIR}`);
  });
}

module.exports = { handleRequest };
