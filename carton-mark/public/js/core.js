// 核心：数据模型、字段替换、条码、图形路径、渲染
(function () {
  'use strict';
  const M = (window.M = window.M || {});

  M.PT = 0.352778; // 1pt = mm
  M.PX_PER_MM = 3.7795;
  M.TEXT_MIN_K = 16; // 文字排版的最小比例（px/mm），见 renderEl
  M.uid = () => Math.random().toString(36).slice(2, 10);
  M.clone = (o) => JSON.parse(JSON.stringify(o));
  M.r1 = (v) => Math.round(v * 10) / 10;
  M.r2 = (v) => Math.round(v * 100) / 100;

  M.FONTS = {
    roboto: { label: 'Roboto Flex · 宽度 25–151', fam: "'Roboto Flex','Noto Sans SC',sans-serif", w: [25, 151] },
    archivo: { label: 'Archivo · 宽度 62–125', fam: "'Archivo','Noto Sans SC',sans-serif", w: [62, 125] },
    oswald: { label: 'Oswald · 窄体', fam: "'Oswald','Noto Sans SC',sans-serif", w: null },
    inter: { label: 'Inter', fam: "'Inter','Noto Sans SC',sans-serif", w: null },
    notosc: { label: '思源黑体 Noto Sans SC', fam: "'Noto Sans SC',sans-serif", w: null },
    // 衬线体
    notoserif: { label: 'Noto Serif · 衬线 · 宽度 62–100', fam: "'Noto Serif','Noto Serif SC',serif", w: [62.5, 100], serif: true },
    robotoslab: { label: 'Roboto Slab · 粗衬线', fam: "'Roboto Slab','Noto Serif SC',serif", w: null, serif: true },
    notoserifsc: { label: '思源宋体 Noto Serif SC', fam: "'Noto Serif SC',serif", w: null, serif: true },
  };

  // 箱规字段
  M.SPEC_FIELDS = [
    { k: 'item', t: '货号', hint: 'ITEM NO.' },
    { k: 'name', t: '品名', hint: '例如 HAIR CLIPPER' },
    { k: 'color', t: '颜色', hint: 'COLOR' },
    { k: 'qty', t: '数量', hint: '每箱几个', num: true },
    { k: 'nw', t: '净重', hint: 'kg', num: true },
    { k: 'gw', t: '毛重', hint: 'kg', num: true },
    { k: 'l', t: '长', hint: 'cm', num: true },
    { k: 'w', t: '宽', hint: 'cm', num: true },
    { k: 'h', t: '高', hint: 'cm', num: true },
    { k: 'ean', t: '条码', hint: '12 或 13 位数字', num: true },
    { k: 'itf', t: '箱码', hint: 'ITF-14 外箱条码，13 或 14 位', num: true },
    { k: 'ctns', t: '箱数', hint: '这个货一共几箱（批量打印时自动带出）', num: true },
  ];
  const TOK = {};
  M.SPEC_FIELDS.forEach((f) => (TOK[f.t] = f.k));

  M.newSpec = () => ({ id: 's' + M.uid(), item: '', name: '', color: '', qty: '', nw: '', gw: '', l: '', w: '', h: '', ean: '', extra: [] });

  M.tokensFor = (spec) => {
    const base = ['{货号}', '{品名}', '{颜色}', '{数量}', '{净重}', '{毛重}', '{尺寸}', '{条码}', '{箱码}', '{序号}', '{总数}'];
    if (spec && spec.extra) spec.extra.forEach((x) => x.k && base.push('{' + x.k + '}'));
    (M.globals || []).forEach((x) => x.k && !base.includes('{' + x.k + '}') && base.push('{' + x.k + '}'));
    base.push('{日期}');
    base.splice(base.indexOf('{尺寸}') + 1, 0, '{体积}');
    return base;
  };

  // 全局字段（设置里填写，所有唛头通用）和日期字段
  M.globals = [];
  M.dateFmt = 'YYYY-MM-DD';
  M.DATE_FORMATS = ['YYYY-MM-DD', 'YYYY/MM/DD', 'YYYY.MM.DD', 'YYYY年MM月DD日', 'DD/MM/YYYY', 'MM/DD/YYYY', 'DD.MM.YYYY'];
  M.formatDate = (d, fmt) => {
    const p2 = (n) => String(n).padStart(2, '0');
    return (fmt || M.dateFmt).replace('YYYY', d.getFullYear()).replace('MM', p2(d.getMonth() + 1)).replace('DD', p2(d.getDate()));
  };
  // ctx 里带了 globals / date（已保存唛头固定下来的数据）就用它们，否则用当前设置和今天
  M.parseDay = (s) => { const [y, mo, d] = String(s).split('-').map(Number); return new Date(y, (mo || 1) - 1, d || 1); };
  const specialToken = (k, ctx) => {
    const g = ((ctx && ctx.globals) || M.globals || []).find((x) => x.k === k && x.v !== '');
    if (g) return g.v;
    const d = ctx && ctx.date ? M.parseDay(ctx.date) : new Date();
    if (k === '日期') return M.formatDate(d, ctx && ctx.dateFmt);
    if (k === '年') return String(d.getFullYear());
    if (k === '月') return String(d.getMonth() + 1).padStart(2, '0');
    if (k === '日') return String(d.getDate()).padStart(2, '0');
    return null;
  };
  // 字段后面可以加换算：{毛重|lbs} {尺寸|inch} {体积|2} {货号|大写}；日期可以加减：{日期+30} {日期+6月}
  M.TOK_FILTERS = [
    { f: 'lbs', t: '公斤换成磅（×2.2046，1 位小数）' },
    { f: 'inch', t: '厘米换成英寸（÷2.54，1 位小数）' },
    { f: '1', t: '保留 1 位小数（2、3 同理）' },
    { f: '大写', t: '英文全部大写' },
  ];
  const num = (v) => { const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : null; };
  const fix = (n, d) => String(+n.toFixed(d));
  function applyFilter(v, f) {
    const s = String(v), F = f.toLowerCase();
    const eachNum = (fn) => s.replace(/\d+(?:\.\d+)?/g, (x) => fn(parseFloat(x)));
    if (F === 'lbs' || F === 'lb') return eachNum((n) => fix(n * 2.20462, 1));
    if (F === 'kg' || F === 'kgs') return eachNum((n) => fix(n / 2.20462, 1));
    if (F === 'inch' || F === 'in') return eachNum((n) => fix(n / 2.54, 1));
    if (F === 'cm') return eachNum((n) => fix(n * 2.54, 1));
    if (/^[0-4]$/.test(F)) { const n = num(s); return n == null ? s : n.toFixed(+F); }
    if (F === '大写' || F === 'upper') return s.toUpperCase();
    if (F === '小写' || F === 'lower') return s.toLowerCase();
    return s;
  }
  function baseToken(k, ctx, m) {
    const spec = ctx && ctx.spec;
    if (k === '序号') return ctx && ctx.sn != null ? ctx.sn : null;
    if (k === '总数') return ctx && ctx.total != null ? String(ctx.total) : null;
    // 日期加减：{日期+30}（天）{日期+6月} {日期-1年}
    const dm = k.match(/^日期\s*([+-])\s*(\d+)\s*(天|日|月|年|d|m|y)?$/i);
    if (dm) {
      const d = ctx && ctx.date ? M.parseDay(ctx.date) : new Date(), n = (dm[1] === '-' ? -1 : 1) * +dm[2], u = (dm[3] || '天').toLowerCase();
      if (u === '月' || u === 'm') d.setMonth(d.getMonth() + n); else if (u === '年' || u === 'y') d.setFullYear(d.getFullYear() + n); else d.setDate(d.getDate() + n);
      return M.formatDate(d, ctx && ctx.dateFmt);
    }
    // 箱规里有的优先用箱规；箱规里没有的，再找全局字段、本次打印填写的内容和日期
    const fromSpec = spec ? resolveSpec(k, spec) : null;
    if (fromSpec != null) return fromSpec;
    const sp = specialToken(k, ctx);
    if (sp != null) return sp;
    const vv = ctx?.vars && Object.hasOwn(ctx.vars, k) ? ctx.vars[k] : null;
    return vv != null && vv !== '' ? String(vv) : null;
  }
  M.resolve = (text, ctx) => String(text == null ? '' : text).replace(/\{([^{}\n]+)\}/g, (m, key) => {
    const parts = key.split('|').map((x) => x.trim()), k = parts[0];
    const v = baseToken(k, ctx, m);
    if (v == null) return m;
    return parts.slice(1).reduce((a, f) => applyFilter(a, f), v);
  });
  // 字段的名字（去掉换算、日期加减）
  M.tokBase = (t) => { const k = String(t).replace(/^\{|\}$/g, '').split('|')[0].trim(); return /^日期\s*[+-]/.test(k) ? '日期' : k; };
  function resolveSpec(k, spec) {
    const m = null;
    if (k === '尺寸') return spec.l && spec.w && spec.h ? `${spec.l}×${spec.w}×${spec.h}` : m;
    if (k === '尺寸*') return spec.l && spec.w && spec.h ? `${spec.l}*${spec.w}*${spec.h}` : m;
    if (k === '尺寸X') return spec.l && spec.w && spec.h ? `${spec.l}X${spec.w}X${spec.h}` : m;
    // 体积（立方米），长宽高按厘米
    if (k === '体积') { const a = num(spec.l), b = num(spec.w), c = num(spec.h); return a && b && c ? (a * b * c / 1e6).toFixed(3) : m; }
    const f = TOK[k];
    if (f) return spec[f] !== '' && spec[f] != null ? spec[f] : m;
    const ex = (spec.extra || []).find((x) => x.k === k);
    if (ex && ex.v !== '') return ex.v;
    return m;
  }

  // 把文字拆成普通文字和 {字段}：编辑时字段显示成实际内容的小块，读回来还是 {字段}
  M.tokSplit = (text) => {
    const out = [], re = /\{([^{}\n]+)\}/g; let last = 0, m;
    const s = String(text == null ? '' : text);
    while ((m = re.exec(s))) { if (m.index > last) out.push({ t: s.slice(last, m.index) }); out.push({ t: m[0], tok: true }); last = m.index + m[0].length; }
    if (last < s.length) out.push({ t: s.slice(last) });
    return out;
  };
  // 一行里有字段但没有内容（箱规里没填）→ 这一行算“空行”。{序号}{总数} 打印时一定有，不算
  M.isEmptyTok = (t, ctx) => { const k = t.slice(1, -1).trim(); if (k === '序号' || k === '总数') return false; const v = M.resolve(t, ctx); return v === t || v === ''; };
  M.emptyLineRanges = (text, ctx) => {
    const lines = String(text == null ? '' : text).split('\n'), out = [];
    let p = 0;
    lines.forEach((ln, i) => {
      const toks = ln.match(/\{[^{}\n]+\}/g);
      if (toks && toks.some((t) => M.isEmptyTok(t, ctx))) {
        let a = p, b = p + ln.length;
        if (i < lines.length - 1) b += 1; else if (i > 0) a -= 1;
        out.push([a, b, ln]);
      }
      p += ln.length + 1;
    });
    return out;
  };
  // 把片段按区间切开，落在区间里的片段打上 flag
  M.flagRanges = (segs, ranges, flag) => {
    if (!ranges.length) return segs;
    const out = []; let p = 0;
    segs.forEach((sg) => {
      const a = p, b = p + sg.t.length; p = b;
      const cuts = new Set([a, b]);
      ranges.forEach(([x, y]) => { if (x > a && x < b) cuts.add(x); if (y > a && y < b) cuts.add(y); });
      const cs = [...cuts].sort((m, n) => m - n);
      for (let i = 0; i < cs.length - 1; i++) {
        const t = sg.t.slice(cs[i] - a, cs[i + 1] - a); if (!t) continue;
        const o = Object.assign({}, sg, { t });
        if (ranges.some(([x, y]) => cs[i] >= x && cs[i + 1] <= y)) o[flag] = true;
        out.push(o);
      }
    });
    return out;
  };
  // 打印 / 预览时：内容太长的“自动压窄”文字横向压缩到框宽（容器要已经在页面里才量得到）
  M.fitTexts = (root) => {
    // 表格单元格：一行放不下就横向压窄（和文字的“自动压窄”一样）
    root.querySelectorAll('.mk-tfit').forEach((sp) => {
      sp.style.transform = '';
      const cell = sp.parentNode, cs = getComputedStyle(cell);
      const avail = cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), nat = sp.offsetWidth;
      if (avail > 0 && nat > avail + 0.5) { sp.style.transform = `scaleX(${avail / nat})`; cell.dataset.squeezed = Math.round((avail / nat) * 100); }
      else delete cell.dataset.squeezed;
    });
    root.querySelectorAll('.mk-el').forEach((n) => {
      if (!n._fit || !n._inner) return;
      const inr = n._inner, keepW = inr.style.width;
      inr.style.width = 'max-content';
      const per = n._tu === 'px' ? n._tk : n._tk * M.PX_PER_MM;
      const nat = (inr.offsetWidth / per) * n._sx;
      if (nat > n._fitW + 0.01 && nat > 0) {
        const f = n._fitW / nat;
        inr.style.transform = `${n._ts !== 1 ? `scale(${n._ts}) ` : ''}scaleX(${n._sx * f})`;
        n.dataset.squeezed = Math.round(f * 100);
      } else inr.style.width = keepW;
    });
  };
  M.serial = (lay, i) => {
    const pad = Math.max(1, Math.min(10, parseInt(lay.pad, 10) || 1));
    const v = (parseInt(lay.start, 10) || 0) + i * (parseInt(lay.step, 10) || 1);
    return String(v).padStart(pad, '0');
  };

  // ---------- EAN-13 ----------
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
  const R = L.map((x) => x.replace(/./g, (b) => (b === '1' ? '0' : '1')));
  const P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  M.ean13 = (raw) => {
    const d = String(raw || '').replace(/\D/g, '');
    if (d.length < 12) return { ok: false, msg: `EAN-13 需要 12 位数字，现在是 ${d.length} 位。` };
    if (d.length > 13) return { ok: false, msg: `EAN-13 最多 13 位数字，现在是 ${d.length} 位。` };
    const body = d.slice(0, 12);
    let s = 0;
    for (let i = 0; i < 12; i++) s += +body[i] * (i % 2 ? 3 : 1);
    const c = (10 - (s % 10)) % 10;
    const full = body + c;
    let msg = `校验位 ${c}，完整条码 ${full}。`;
    if (d.length === 13 && d[12] !== String(c)) msg = `第 13 位应为 ${c}，已按正确校验位生成 ${full}。`;
    const p = P[+full[0]];
    let bits = '101';
    for (let i = 1; i <= 6; i++) bits += (p[i - 1] === 'L' ? L : G)[+full[i]];
    bits += '01010';
    for (let i = 7; i <= 12; i++) bits += R[+full[i]];
    bits += '101';
    return { ok: true, full, bits, msg, fixed: d.length === 13 && d[12] !== String(c) };
  };

  // ---------- 图形路径（单位 mm，盒子 w×h） ----------
  M.shapePath = (kind, w, h, sw, r) => {
    const a = sw / 2;
    switch (kind) {
      case 'line': return `M0,${h / 2}H${w}`;
      case 'triangle': return `M${w / 2},${a}L${w - a},${h - a}L${a},${h - a}Z`;
      case 'diamond': return `M${w / 2},${a}L${w - a},${h / 2}L${w / 2},${h - a}L${a},${h / 2}Z`;
      case 'ellipse': {
        const rx = Math.max(0.1, w / 2 - a), ry = Math.max(0.1, h / 2 - a);
        return `M${a},${h / 2}A${rx},${ry} 0 1 0 ${w - a},${h / 2}A${rx},${ry} 0 1 0 ${a},${h / 2}Z`;
      }
      default: {
        const rr = Math.max(0, Math.min(r || 0, (w - sw) / 2, (h - sw) / 2));
        if (!rr) return `M${a},${a}H${w - a}V${h - a}H${a}Z`;
        return `M${a + rr},${a}H${w - a - rr}A${rr},${rr} 0 0 1 ${w - a},${a + rr}V${h - a - rr}A${rr},${rr} 0 0 1 ${w - a - rr},${h - a}H${a + rr}A${rr},${rr} 0 0 1 ${a},${h - a - rr}V${a + rr}A${rr},${rr} 0 0 1 ${a + rr},${a}Z`;
      }
    }
  };

  // 包装储运标志（自绘，100×100 坐标）
  M.SYMBOLS = {
    up: { t: '向上', svg: '<rect x="31" y="34" width="9" height="46"/><polygon points="20,40 35.5,12 51,40"/><rect x="60" y="34" width="9" height="46"/><polygon points="49,40 64.5,12 80,40"/><rect x="16" y="84" width="68" height="6"/>' },
    fragile: { t: '易碎', svg: '<path d="M28,10H72V30C72,49 60,58 50,58C40,58 28,49 28,30Z"/><polyline points="45,12 53,24 45,33 54,44" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="miter"/><rect x="46.5" y="57" width="7" height="25"/><rect x="32" y="81" width="36" height="7"/>' },
    dry: { t: '怕湿', svg: '<path d="M10,54C10,26 90,26 90,54C84,49 77,49 70,54C64,49 56,49 50,54C44,49 36,49 30,54C24,49 16,49 10,54Z"/><rect x="47.5" y="30" width="5" height="50"/><path d="M52.5,78C52.5,90 36,90 36,80" fill="none" stroke="#000" stroke-width="5"/><path d="M24,6C24,6 19,13 19,16A5,5 0 0 0 29,16C29,13 24,6 24,6Z"/><path d="M50,2C50,2 45,9 45,12A5,5 0 0 0 55,12C55,9 50,2 50,2Z"/><path d="M76,6C76,6 71,13 71,16A5,5 0 0 0 81,16C81,13 76,6 76,6Z"/>' },
    stack: { t: '堆码极限', svg: '<rect x="14" y="78" width="72" height="6"/><rect x="30" y="56" width="40" height="18" fill="none" stroke="#000" stroke-width="5"/><polygon points="36,40 50,24 64,40"/><rect x="46" y="38" width="8" height="12"/><rect x="26" y="12" width="48" height="6"/>' },
  };

  // ---------- 富文本：一段文字拆成若干片段，每段可以有自己的样式 ----------
  // el.segs = [{ t: '文字', st: { fs, weight, font, wdth, ls, color } }]，el.text 始终是全部文字
  const STYLE_KEYS = ['fs', 'weight', 'font', 'wdth', 'ls', 'color'];
  M.STYLE_KEYS = STYLE_KEYS;
  const cleanSt = (st) => { const o = {}; STYLE_KEYS.forEach((k) => { if (st && st[k] != null && st[k] !== '') o[k] = st[k]; }); return o; };
  const sameSt = (a, b) => STYLE_KEYS.every((k) => (a[k] == null ? null : a[k]) === (b[k] == null ? null : b[k]));
  M.segsOf = (el) => (el.segs && el.segs.length ? el.segs : [{ t: el.text || '', st: {} }]);
  M.normSegs = (segs) => {
    const out = [];
    segs.forEach((sg) => {
      if (!sg.t) return;
      const st = cleanSt(sg.st), last = out[out.length - 1];
      if (last && sameSt(last.st, st)) last.t += sg.t; else out.push({ t: sg.t, st });
    });
    return out;
  };
  M.setSegs = (el, segs) => {
    segs = M.normSegs(segs);
    el.text = segs.map((x) => x.t).join('');
    if (!segs.length || (segs.length === 1 && !Object.keys(segs[0].st).length)) delete el.segs; else el.segs = segs;
  };
  const splitAt = (segs, pos) => {
    const out = []; let p = 0;
    segs.forEach((sg) => {
      const a = p, b = p + sg.t.length;
      if (pos > a && pos < b) { out.push({ t: sg.t.slice(0, pos - a), st: Object.assign({}, sg.st) }, { t: sg.t.slice(pos - a), st: Object.assign({}, sg.st) }); }
      else out.push({ t: sg.t, st: Object.assign({}, sg.st) });
      p = b;
    });
    return out;
  };
  // 给 [s, e) 这段字设置样式；值为 null 表示去掉单独样式
  M.styleRange = (el, s, e, patch) => {
    let segs = splitAt(splitAt(M.segsOf(el), s), e), p = 0;
    segs.forEach((sg) => {
      const a = p, b = p + sg.t.length;
      if (a >= s && b <= e && b > a) for (const k in patch) { if (patch[k] == null) delete sg.st[k]; else sg.st[k] = patch[k]; }
      p = b;
    });
    M.setSegs(el, segs);
  };
  // 第 pos 个字的样式（片段样式覆盖整体样式）
  M.styleAt = (el, pos) => {
    const segs = M.segsOf(el);
    let p = 0, st = segs.length ? segs[segs.length - 1].st : {};
    for (const sg of segs) { if (pos < p + sg.t.length) { st = sg.st; break; } p += sg.t.length; }
    const o = {}; STYLE_KEYS.forEach((k) => (o[k] = st[k] != null ? st[k] : el[k]));
    return o;
  };
  M.rangeHasOwnStyle = (el, s, e) => { let p = 0; return M.segsOf(el).some((sg) => { const a = p, b = (p += sg.t.length); return b > s && a < e && Object.keys(sg.st).length; }); };
  // 把 [s, e) 换成 ins，新插入的字沿用前一个字的样式
  M.replaceText = (el, s, e, ins) => {
    if (!el.segs) { el.text = (el.text || '').slice(0, s) + ins + (el.text || '').slice(e); return; }
    const segs = splitAt(splitAt(M.segsOf(el), s), e), out = []; let p = 0, inherit = null, done = false;
    segs.forEach((sg) => {
      const a = p, b = p + sg.t.length; p = b;
      if (b <= s) { out.push(sg); inherit = sg.st; return; }
      if (!done) { out.push({ t: ins, st: Object.assign({}, inherit || sg.st) }); done = true; }
      if (a >= e) out.push(sg);
    });
    if (!done) out.push({ t: ins, st: Object.assign({}, inherit || {}) });
    M.setSegs(el, out);
  };
  // 整段换成新文字，尽量保留原有的单独样式（只替换改动的那一截）
  M.setTextKeep = (el, nt) => {
    const ot = el.text || '';
    if (ot === nt) return;
    if (!el.segs) { el.text = nt; return; }
    let a = 0; while (a < ot.length && a < nt.length && ot[a] === nt[a]) a++;
    let b = 0; while (b < ot.length - a && b < nt.length - a && ot[ot.length - 1 - b] === nt[nt.length - 1 - b]) b++;
    M.replaceText(el, a, ot.length - b, nt.slice(a, nt.length - b));
  };

  // ---------- SVG：导入时清理掉脚本和外部链接 ----------
  const SVG_DROP = ['script', 'foreignObject', 'iframe', 'object', 'embed', 'audio', 'video', 'animate', 'animateMotion', 'animateTransform', 'set', 'metadata', 'title', 'desc', 'image'];
  M.sanitizeSvg = (text) => {
    const doc = new DOMParser().parseFromString(String(text || ''), 'image/svg+xml');
    const svg = doc.documentElement;
    if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length) throw new Error('不是有效的 SVG 文件');
    SVG_DROP.forEach((t) => Array.from(svg.getElementsByTagName(t)).forEach((n) => n.remove()));
    const all = [svg].concat(Array.from(svg.getElementsByTagName('*')));
    all.forEach((n) => {
      Array.from(n.attributes).forEach((a) => {
        const name = a.name.toLowerCase(), v = a.value.trim();
        if (name.startsWith('on')) n.removeAttribute(a.name);
        else if ((name === 'href' || name === 'xlink:href') && !v.startsWith('#')) n.removeAttribute(a.name);
        else if (/url\(\s*['"]?(?!#)/i.test(v) || /javascript:/i.test(v)) n.removeAttribute(a.name);
      });
      if (n.nodeName.toLowerCase() === 'style') n.textContent = n.textContent.replace(/@import[^;]*;?/gi, '').replace(/url\(\s*['"]?(?!#)[^)]*\)/gi, 'none');
    });
    let vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || vb.some(isNaN) || !vb[2] || !vb[3]) {
      const w = parseFloat(svg.getAttribute('width')) || 100, hh = parseFloat(svg.getAttribute('height')) || 100;
      vb = [0, 0, w, hh];
      svg.setAttribute('viewBox', vb.join(' '));
    }
    svg.removeAttribute('width'); svg.removeAttribute('height');
    // 给 id 加前缀，避免多个图标放在一起时互相串
    const pre = 's' + M.uid().slice(0, 5) + '-';
    let markup = new XMLSerializer().serializeToString(svg);
    const ids = Array.from(svg.querySelectorAll('[id]')).map((n) => n.id).filter(Boolean);
    ids.forEach((id) => {
      const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      markup = markup.replace(new RegExp(`id="${esc}"`, 'g'), `id="${pre}${id}"`).replace(new RegExp(`#${esc}(?![\\w-])`, 'g'), `#${pre}${id}`);
    });
    const parts = svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text,use').length;
    if (!parts) throw new Error('这个 SVG 里没有可以显示的图形');
    return { markup, w: vb[2], h: vb[3], parts };
  };
  const svgCache = new Map();
  M.svgParts = (svgNode) => Array.from(svgNode.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text,use'));
  const paintOf = (node, prop, stop) => {
    for (let n = node; n && n !== stop.parentNode; n = n.parentNode) {
      if (!n.getAttribute) continue;
      const sv = n.style && n.style.getPropertyValue(prop); if (sv) return sv.trim();
      const av = n.getAttribute(prop); if (av) return av.trim();
    }
    return prop === 'fill' ? 'black' : 'none';
  };
  M.svgNode = (el) => {
    let tpl = svgCache.get(el.markup);
    if (!tpl) {
      const doc = new DOMParser().parseFromString(el.markup || '<svg xmlns="http://www.w3.org/2000/svg"/>', 'image/svg+xml');
      tpl = document.importNode(doc.documentElement, true);
      if (svgCache.size > 200) svgCache.clear();
      svgCache.set(el.markup, tpl);
    }
    const svg = tpl.cloneNode(true);
    svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
    svg.setAttribute('preserveAspectRatio', el.keep === false ? 'none' : 'xMidYMid meet');
    svg.style.display = 'block'; svg.style.overflow = 'visible';
    if (el.flipX || el.flipY) svg.style.transform = `scale(${el.flipX ? -1 : 1},${el.flipY ? -1 : 1})`;
    const parts = M.svgParts(svg), ov = el.parts || {};
    parts.forEach((p, i) => {
      const o = ov[i] || {};
      const color = o.color || el.color;
      if (color) {
        if (paintOf(p, 'fill', svg) !== 'none') p.style.setProperty('fill', color);
        if (paintOf(p, 'stroke', svg) !== 'none') p.style.setProperty('stroke', color);
      }
      if (o.hidden) p.style.setProperty('display', 'none');
    });
    return svg;
  };

  // ---------- 渲染 ----------
  // ctx: { k: 每 mm 的长度数值, u: 'px'|'mm', spec, sn, total, editor: bool }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  M.textMetrics = (el, out) => {
    const f = M.FONTS[el.font] || M.FONTS.roboto;
    // 没填上的 {字段} 只是占位，不算中文
    const cjk = /[\u3000-\u9fff\uff00-\uffef]/.test(out.replace(/\{[^{}\n]*\}/g, ''));
    const mode = el.wmode || 'auto';
    const useAxis = !!f.w && (mode === 'axis' || (mode === 'auto' && !cjk));
    let vw = 100, sx = (el.wdth || 100) / 100;
    if (useAxis) { vw = Math.min(f.w[1], Math.max(f.w[0], el.wdth || 100)); sx = (el.wdth || 100) / vw; }
    return { f, cjk, vw, sx, native: useAxis, mode, hasAxis: !!f.w };
  };

  // ---------- 条件显示 / 图片跟着字段切换 ----------
  // 字段现在的值（没有内容时是空字符串）
  M.fieldVal = (field, ctx) => { const t = `{${String(field || '').replace(/^\{|\}$/g, '')}}`, v = M.resolve(t, ctx); return v === t ? '' : String(v); };
  // 一组候选值：逗号、顿号、斜杠分开都行
  const valList = (s) => String(s || '').split(/[,，、/|]/).map((x) => x.trim().toLowerCase()).filter(Boolean);
  const valMatch = (v, list) => { const x = String(v).trim().toLowerCase(); return valList(list).some((c) => c === x); };
  M.COND_OPS = [['eq', '等于'], ['ne', '不等于'], ['has', '包含'], ['filled', '有内容'], ['empty', '没有内容']];
  M.condOK = (el, ctx) => {
    const c = el.cond; if (!c || !c.field) return true;
    const v = M.fieldVal(c.field, ctx);
    if (c.op === 'filled') return v.trim() !== '';
    if (c.op === 'empty') return v.trim() === '';
    if (c.op === 'ne') return !valMatch(v, c.val);
    if (c.op === 'has') return valList(c.val).some((x) => v.toLowerCase().includes(x));
    return valMatch(v, c.val);
  };
  // 图片：按字段的值换成对应的图片；都对不上时用默认图片，或者不印
  M.imgSrcFor = (el, ctx) => {
    const vr = el.vary; if (!vr || !vr.field) return { src: el.src, vary: false };
    const v = M.fieldVal(vr.field, ctx);
    const row = (vr.rows || []).find((r) => r.src && valMatch(v, r.v));
    if (row) return { src: row.src, vary: true, hit: row };
    return { src: vr.miss === 'hide' ? null : el.src, vary: false, none: true };
  };
  // ---------- 表格 ----------
  // el.cols / el.rows：各列宽、各行高的比例；el.cells[r][c]：{ t, cs, rs, align, valign, fs, weight, color, fill, font, wrap }
  M.tableGrid = (el) => {
    const cw = (el.cols || [1]).map((v) => Math.max(0.01, +v || 1)), rh = (el.rows || [1]).map((v) => Math.max(0.01, +v || 1));
    const sw = cw.reduce((a, b) => a + b, 0), sh = rh.reduce((a, b) => a + b, 0);
    const xs = [0], ys = [0];
    cw.forEach((v) => xs.push(xs[xs.length - 1] + (v / sw) * el.w)); rh.forEach((v) => ys.push(ys[ys.length - 1] + (v / sh) * el.h));
    const R = rh.length, C = cw.length, cov = Array.from({ length: R }, () => Array(C).fill(null)), cells = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (cov[r][c]) continue;
      const cell = ((el.cells || [])[r] || [])[c] || {};
      let rs = Math.max(1, Math.min(R - r, cell.rs || 1)), cs = Math.max(1, Math.min(C - c, cell.cs || 1));
      for (let j = 1; j < cs; j++) if (cov[r][c + j]) { cs = j; break; }
      const id = [r, c]; // 同一个合并格共用一个对象，画线时按引用比较
      for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) cov[r + i][c + j] = id;
      cells.push({ r, c, rs, cs, x: xs[c], y: ys[r], w: xs[c + cs] - xs[c], h: ys[r + rs] - ys[r], cell });
    }
    return { xs, ys, cov, cells, R, C };
  };
  M.tableCellAt = (el, mx, my) => { const G = M.tableGrid(el); return G.cells.find((g) => mx >= g.x && mx <= g.x + g.w && my >= g.y && my <= g.y + g.h) || null; };
  M.tableBorder = (el, side) => ({
    enabled: side === 'inner' || el.outer !== false,
    width: el.bw ?? 0.5,
    color: el.bc || '#000',
    opacity: 1,
    ...el.tableBorders?.[side],
  });
  M.renderTable = (el, ctx, box) => {
    const k = ctx.k, u = ctx.u, G = M.tableGrid(el);
    const kpx = u === 'px' ? k : k * M.PX_PER_MM, big = !ctx.noTextScale && kpx < M.TEXT_MIN_K;
    const tk = big ? M.TEXT_MIN_K : k, tu = big ? 'px' : u, ts = big ? kpx / M.TEXT_MIN_K : 1, T = (v) => v * tk + tu;
    const wrap = document.createElement('div');
    wrap.style.cssText = `position:absolute;left:0;top:0;width:${T(el.w)};height:${T(el.h)};transform-origin:0 0;${ts !== 1 ? `transform:scale(${ts});` : ''}`;
    const pad = el.pad != null ? +el.pad : 1.5;
    const AL = { left: 'flex-start', center: 'center', right: 'flex-end' }, VA = { top: 'flex-start', middle: 'center', bottom: 'flex-end' };
    G.cells.forEach((g) => {
      const c = g.cell, f = M.FONTS[c.font || el.font] || M.FONTS.archivo || M.FONTS.roboto;
      const al = c.align || el.align || 'left', va = c.valign || el.valign || 'middle';
      const d = document.createElement('div');
      d.className = 'mk-tcell'; d.dataset.rc = `${g.r},${g.c}`;
      d.style.cssText = `position:absolute;left:${T(g.x)};top:${T(g.y)};width:${T(g.w)};height:${T(g.h)};box-sizing:border-box;padding:0 ${T(pad)};display:flex;align-items:${VA[va] || 'center'};justify-content:${AL[al] || 'flex-start'};overflow:hidden;${c.fill ? `background:${c.fill};` : ''}`;
      const raw = String(c.t || '');
      const out = ctx.raw || ctx.showTok ? raw : M.resolve(raw, ctx);
      if (out) {
        const sp = document.createElement('span');
        const wrapOn = !!c.wrap;
        sp.className = wrapOn ? 'mk-tspan' : 'mk-tspan mk-tfit';
        sp.style.cssText = `display:inline-block;font-family:${f.fam};font-size:${(c.fs || el.fs || 10) * M.PT * tk}${tu};font-weight:${c.weight || el.weight || 400};color:${c.color || el.color || '#000'};line-height:1.15;letter-spacing:${c.ls || 0}em;white-space:${wrapOn ? 'pre-wrap' : 'pre'};text-align:${al};transform-origin:${al === 'center' ? '50%' : al === 'right' ? '100%' : '0'} 50%;${wrapOn ? 'max-width:100%;' : ''}`;
        sp.textContent = out;
        d.appendChild(sp);
      }
      wrap.appendChild(d);
    });
    box.appendChild(wrap);
    const inner = M.tableBorder(el, 'inner'), outer = M.tableBorder(el, 'outer');
    const visible = (line) => line.enabled && line.width > 0 && line.opacity > 0;
    const stroke = (line) => ({ fill: 'none', stroke: line.color, 'stroke-width': line.width, 'stroke-opacity': line.opacity });
    if (visible(inner) || visible(outer)) {
      const svg = svgEl('svg', { viewBox: `0 0 ${el.w} ${el.h}`, width: '100%', height: '100%', preserveAspectRatio: 'none' });
      svg.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none';
      let dpath = '';
      // 内部竖线：左右两格不是同一个（合并）格子时才画
      for (let j = 1; j < G.C; j++) { let y0 = null; for (let r = 0; r <= G.R; r++) { const cut = r < G.R && G.cov[r][j - 1] !== G.cov[r][j]; if (cut && y0 == null) y0 = G.ys[r]; if (!cut && y0 != null) { dpath += `M${G.xs[j]} ${y0}V${G.ys[r]}`; y0 = null; } } }
      for (let i = 1; i < G.R; i++) { let x0 = null; for (let c = 0; c <= G.C; c++) { const cut = c < G.C && G.cov[i - 1][c] !== G.cov[i][c]; if (cut && x0 == null) x0 = G.xs[c]; if (!cut && x0 != null) { dpath += `M${x0} ${G.ys[i]}H${G.xs[c]}`; x0 = null; } } }
      if (dpath && visible(inner)) svg.appendChild(svgEl('path', { d: dpath, ...stroke(inner), 'stroke-linecap': 'butt' }));
      if (visible(outer)) {
        const bw = outer.width;
        svg.appendChild(svgEl('rect', { x: bw / 2, y: bw / 2, width: Math.max(0, el.w - bw), height: Math.max(0, el.h - bw), ...stroke(outer) }));
      }
      box.appendChild(svg);
    }
  };

  M.renderEl = (el, ctx) => {
    const k = ctx.k, u = ctx.u;
    const L = (v) => v * k + u;
    const box = document.createElement('div');
    box.className = 'mk-el';
    box.dataset.id = el.id;
    box.style.cssText = `position:absolute;left:${L(el.x)};top:${L(el.y)};width:${L(el.w)};height:${L(el.h)};transform:rotate(${el.rot || 0}deg);transform-origin:50% 50%;`;
    if (el.hidden) box.style.display = 'none';
    // 条件不满足：打印时不印，编辑时淡淡地显示
    if (!M.condOK(el, ctx)) { if (ctx.editor) box.classList.add('mk-cond-off'); else box.style.display = 'none'; }

    if (el.type === 'text') {
      const out = ctx.raw || ctx.showTok ? (el.text || '') : M.resolve(el.text, ctx);
      const m = M.textMetrics(el, out);
      const inner = document.createElement('div');
      inner.className = 'mk-text';
      // 字画得小时（缩小的画板、预览卡片、按实际毫米打印），浏览器排版会失真（字形宽度取整变宽）。
      // 这时先按 TEXT_MIN_K（px/mm）排版，再整体等比缩小，保证编辑、预览、打印的文字比例一致。
      const kpx = u === 'px' ? k : k * M.PX_PER_MM, big = !ctx.noTextScale && kpx < M.TEXT_MIN_K;
      const tk = big ? M.TEXT_MIN_K : k, tu = big ? 'px' : u, ts = big ? kpx / M.TEXT_MIN_K : 1;
      const fsz = (el.fs || 12) * M.PT * tk;
      const wrap = el.wrap && !el.autoW && !el.vertical && !el.fit;
      inner.style.cssText = `position:absolute;left:0;top:0;font-family:${m.f.fam};font-size:${fsz}${tu};font-weight:${el.weight || 400};font-variation-settings:'wdth' ${m.vw};line-height:${el.lh || 1.15};letter-spacing:${el.ls || 0}em;text-align:${el.align || 'left'};white-space:pre;color:${el.color || '#000'};transform:${ts !== 1 ? `scale(${ts}) ` : ''}scaleX(${m.sx});transform-origin:0 0;${el.vertical ? 'writing-mode:vertical-rl;text-orientation:mixed;' : ''}`;
      if (wrap) { inner.style.whiteSpace = 'pre-wrap'; inner.style.overflowWrap = 'anywhere'; }
      if (el.autoW) inner.style.width = 'max-content';
      else inner.style.width = (el.w / m.sx) * tk + tu;
      if (el.vertical && !el.autoW) { inner.style.width = 'max-content'; inner.style.height = el.h * tk + tu; }
      // 按片段渲染，每段可以有自己的字体、字号、字重、字宽、字距、颜色
      let segs = M.segsOf(el).map((sg) => ({ t: sg.t, st: sg.st }));
      // 字段没内容的行：按设置整行跳过输出，编辑时仍显示其占位字段。
      const dropR = !ctx.raw && !ctx.showTok && el.hideEmpty !== false ? M.emptyLineRanges(el.text, ctx) : [];
      if (ctx.hl && ctx.hl.e > ctx.hl.s) {
        let p = 0; const out2 = [];
        segs.forEach((sg) => {
          const a = p, b = p + sg.t.length; p = b;
          const cuts = [a, Math.max(a, Math.min(b, ctx.hl.s)), Math.max(a, Math.min(b, ctx.hl.e)), b];
          for (let c = 0; c < 3; c++) if (cuts[c + 1] > cuts[c]) out2.push({ t: sg.t.slice(cuts[c] - a, cuts[c + 1] - a), st: sg.st, hl: c === 1 });
        });
        segs = out2;
      }
      segs = M.flagRanges(segs, dropR, 'drop');
      segs.forEach((sg) => {
        if (sg.drop && !ctx.editor) return;
        const sp = document.createElement('span');
        if (sg.drop) sp.classList.add('mk-drop');
        const st = sg.st || {};
        if (ctx.showTok) sp.textContent = sg.t;
        else if (ctx.raw && ctx.chips) {
          // 实际预览里可以编辑字段值，保留未修改的字段绑定。
          M.tokSplit(sg.t).forEach((pt) => {
            const v = pt.tok ? M.resolve(pt.t, ctx) : null;
            if (pt.tok && v !== pt.t) {
              const c = document.createElement('span');
              c.className = 'mk-chip';
              c.dataset.tok = pt.t;
              c.dataset.tokValue = v;
              c.textContent = v;
              sp.appendChild(c);
            }
            else sp.appendChild(document.createTextNode(pt.t));
          });
        } else if (ctx.raw) sp.textContent = sg.t;
        else if (ctx.editor) {
          M.tokSplit(sg.t).forEach((pt) => {
            const v = pt.tok ? M.resolve(pt.t, ctx) : pt.t;
            if (!pt.tok || (v !== pt.t && !ctx.markTok)) { sp.appendChild(document.createTextNode(v)); return; }
            const field = document.createElement('span');
            field.className = v === pt.t ? 'mk-tok-empty' : 'mk-tokv';
            field.textContent = v === pt.t ? M.tokBase(pt.t) : v;
            sp.appendChild(field);
          });
        } else sp.textContent = M.resolve(sg.t, ctx);
        if (Object.keys(st).length) sp.dataset.st = JSON.stringify(st);
        if (sg.hl) sp.classList.add('mk-hl');
        const fnt = st.font ? M.FONTS[st.font] || m.f : m.f;
        if (st.font) sp.style.fontFamily = fnt.fam;
        if (st.fs) sp.style.fontSize = st.fs * M.PT * tk + tu;
        if (st.weight) sp.style.fontWeight = st.weight;
        if (st.ls != null) sp.style.letterSpacing = st.ls + 'em';
        if (st.color) sp.style.color = st.color;
        if (st.wdth != null && fnt.w && m.native) sp.style.fontVariationSettings = `'wdth' ${Math.min(fnt.w[1], Math.max(fnt.w[0], st.wdth))}`;
        inner.appendChild(sp);
      });
      if (!out) inner.appendChild(document.createTextNode(ctx.raw ? '\u200b' : ' '));
      else if (out.endsWith('\n')) inner.appendChild(document.createTextNode(ctx.raw ? '\u200b' : ' ')); // 末尾空行要有东西撑着才显示、才能放光标
      box.appendChild(inner);
      box._inner = inner; box._sx = m.sx; box._tk = tk; box._tu = tu; box._ts = ts;
      if (el.fit && !el.autoW && !el.vertical) { box._fit = true; box._fitW = el.w; }
    } else if (el.type === 'barcode') {
      const r = M.barcode(el.fmt || 'ean13', M.resolve(el.code, ctx));
      if (!r.ok) {
        const ph = document.createElement('div');
        ph.className = 'mk-ph';
        ph.style.cssText = `width:100%;height:100%;border:${0.3 * k}${u} dashed #c33;color:#c33;display:flex;align-items:center;justify-content:center;text-align:center;font:600 ${2.6 * k}${u}/1.3 sans-serif;`;
        ph.textContent = ctx.editor ? ((M.BARCODE_TYPES.find((t) => t.id === (el.fmt || 'ean13')) || {}).t || '条码') + ' 待填写' : '';
        if (!ctx.editor) ph.style.border = '0';
        box.appendChild(ph);
      } else {
        const w = el.w, h = el.h, U = r.qL + r.bits.length + r.qR, mu = w / U;
        const show = el.showText !== false;
        const center = r.text === 'center';
        let txt = 0;
        if (show) txt = center ? Math.min(h * 0.24, Math.max(mu * 9, w * 0.06)) : Math.min(mu * 9, h * 0.3);
        const bearer = r.bearer && el.bearer !== false ? Math.max(mu * 5, 0.3) : 0;
        const barTop = bearer, barH = Math.max(1, h - txt - bearer * 2);
        const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: '100%', preserveAspectRatio: 'none', 'shape-rendering': 'crispEdges' });
        svg.style.display = 'block'; svg.style.overflow = 'visible';
        const b = r.bits; let i = 0;
        while (i < b.length) {
          if (b[i] !== '1') { i++; continue; }
          let j = i; const tall = r.tall(i);
          while (j < b.length && b[j] === '1' && r.tall(j) === tall) j++;
          svg.appendChild(svgEl('rect', { x: (r.qL + i) * mu, y: barTop, width: (j - i) * mu, height: tall && show ? barH + txt * 0.5 : barH, fill: '#000' }));
          i = j;
        }
        if (bearer) {
          // ITF-14 的保护框
          svg.appendChild(svgEl('rect', { x: bearer / 2, y: bearer / 2, width: w - bearer, height: barH + bearer, fill: 'none', stroke: '#000', 'stroke-width': bearer }));
        }
        if (show) {
          const fs = txt * 0.92 * ((el.dScale || 100) / 100);
          const ty = barTop + barH + bearer + txt * 0.9 + (el.dGap || 0);
          const dfam = el.dFont && M.FONTS[el.dFont] ? M.FONTS[el.dFont].fam : "'Roboto Flex','Inter',sans-serif";
          const mk = (str, x, len, scale) => {
            const t = svgEl('text', { x, y: ty, 'font-size': fs * (scale || 1), 'font-family': dfam, 'font-weight': el.dWeight || 400, 'text-anchor': 'middle', fill: '#000' });
            if (len) { t.setAttribute('textLength', len); t.setAttribute('lengthAdjust', 'spacing'); }
            t.textContent = str;
            svg.appendChild(t);
          };
          const f = r.full, q = r.qL;
          if (r.text === 'ean13') { mk(f[0], mu * 5.5); mk(f.slice(1, 7), mu * (q + 24), mu * 38); mk(f.slice(7), mu * (q + 71), mu * 38); }
          else if (r.text === 'ean8') { mk(f.slice(0, 4), mu * (q + 17), mu * 24); mk(f.slice(4), mu * (q + 50), mu * 24); }
          else if (r.text === 'upca') { mk(f[0], mu * 4.5, 0, 0.75); mk(f.slice(1, 6), mu * (q + 27.5), mu * 30); mk(f.slice(6, 11), mu * (q + 67.5), mu * 30); mk(f[11], mu * (q + 95 + 4.5), 0, 0.75); }
          else mk(r.label, w / 2);
        }
        box.appendChild(svg);
      }
    } else if (el.type === 'qr') {
      const data = M.resolve(el.data || '', ctx);
      let qr = null, err = '';
      const isDM = el.sym === 'dm' || el.sym === 'gs1dm';
      if (isDM) {
        const r = M.dataMatrix ? M.dataMatrix(data, el.sym === 'gs1dm') : { ok: false, msg: '条码组件没有加载' };
        if (r.ok) qr = { dm: r, getModuleCount: () => r.cols, isDark: r.isDark }; else err = r.msg;
      } else if (!data) err = '二维码内容是空的';
      else if (typeof window.qrcode !== 'function') err = '二维码组件没有加载';
      else {
        try { qr = window.qrcode(0, el.ec || 'M'); qr.addData(data, 'Byte'); qr.make(); }
        catch (e) { qr = null; err = '内容太长，放不进二维码'; }
      }
      if (!qr) {
        const ph = document.createElement('div');
        ph.style.cssText = `width:100%;height:100%;border:${0.3 * k}${u} dashed #c33;color:#c33;display:flex;align-items:center;justify-content:center;text-align:center;font:600 ${2.6 * k}${u}/1.3 sans-serif;`;
        ph.textContent = ctx.editor ? err : '';
        box._qrErr = err;
        if (!ctx.editor) ph.style.border = '0';
        box.appendChild(ph);
      } else {
        const n = qr.getModuleCount(), nr = qr.dm ? qr.dm.rows : n, m = el.quiet === false ? 0 : qr.dm ? 1 : 2, N = n + m * 2, NR = nr + m * 2;
        let d = '';
        for (let r2 = 0; r2 < nr; r2++) for (let c = 0; c < n; c++) if (qr.isDark(r2, c)) d += `M${c + m} ${r2 + m}h1v1h-1z`;
        const svg = svgEl('svg', { viewBox: `0 0 ${N} ${NR}`, width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet', 'shape-rendering': 'crispEdges' });
        svg.style.display = 'block';
        svg.appendChild(svgEl('path', { d, fill: el.color || '#000' }));
        box.appendChild(svg);
        box._qr = qr.dm ? { n, dm: true, msg: qr.dm.msg } : { n, version: Math.round((n - 17) / 4) };
      }
    } else if (el.type === 'table') {
      M.renderTable(el, ctx, box);
    } else if (el.type === 'image') {
      const IS = M.imgSrcFor(el, ctx);
      if (IS.none && !IS.src && el.vary && el.vary.miss === 'hide') { if (ctx.editor) box.classList.add('mk-cond-off'); else box.style.display = 'none'; }
      if (IS.vary) {
        // 换成的图片按比例放进框里（不套用原图的裁切）
        const img = document.createElement('img');
        img.src = IS.src; img.alt = ''; img.draggable = false;
        const f = M.imgFilter(el);
        if (f.svg) box.appendChild(f.svg);
        img.style.cssText = `width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;${f.css ? 'filter:' + f.css + ';' : ''}${el.opacity != null && el.opacity < 100 ? 'opacity:' + el.opacity / 100 + ';' : ''}`;
        box.appendChild(img);
      } else if (el.src) {
        box.style.overflow = 'hidden';
        const img = document.createElement('img');
        img.src = el.src; img.alt = ''; img.draggable = false;
        const c = el.crop;
        const flip = el.flipX || el.flipY ? `transform:scale(${el.flipX ? -1 : 1},${el.flipY ? -1 : 1});` : '';
        // 裁切：c 是看得见的那一块在整张图里的位置（0–1），图片按整张的大小摆进框里，多出来的被框裁掉
        const pos = c ? `position:absolute;left:${(-c.x / c.w) * 100}%;top:${(-c.y / c.h) * 100}%;width:${100 / c.w}%;height:${100 / c.h}%;max-width:none;` : 'width:100%;height:100%;object-fit:contain;';
        const f = M.imgFilter(el);
        if (f.svg) box.appendChild(f.svg);
        img.style.cssText = `${pos}display:block;pointer-events:none;${f.css ? 'filter:' + f.css + ';' : ''}${flip}${el.opacity != null && el.opacity < 100 ? 'opacity:' + el.opacity / 100 + ';' : ''}`;
        box.appendChild(img);
      } else if (ctx.editor) {
        const ph = document.createElement('div');
        ph.style.cssText = `width:100%;height:100%;border:${0.3 * k}${u} dashed #999;color:#888;display:flex;align-items:center;justify-content:center;font:500 ${2.6 * k}${u}/1.3 sans-serif;text-align:center;`;
        ph.textContent = '双击或把图片拖进来';
        box.appendChild(ph);
      }
    } else if (el.type === 'svg') {
      box.appendChild(M.svgNode(el));
    } else if (el.type === 'symbol') {
      const s = M.SYMBOLS[el.kind] || M.SYMBOLS.up;
      const fr = el.frame ? 6 : 0;
      const svg = svgEl('svg', { viewBox: `${-fr} ${-fr} ${100 + fr * 2} ${100 + fr * 2}`, width: '100%', height: '100%', preserveAspectRatio: 'none' });
      svg.style.display = 'block';
      const col = el.color || '#000', bg = el.bg || null;
      if (bg) svg.appendChild(svgEl('rect', { x: -fr, y: -fr, width: 100 + fr * 2, height: 100 + fr * 2, fill: bg }));
      if (el.frame) svg.appendChild(svgEl('rect', { x: -fr + 1.5, y: -fr + 1.5, width: 97 + fr * 2, height: 97 + fr * 2, fill: 'none', stroke: col, 'stroke-width': 3 }));
      const sign = svgEl('g', { fill: col });
      sign.innerHTML = s.svg;
      if (bg) sign.querySelectorAll('[stroke="#fff"]').forEach((part) => part.setAttribute('stroke', bg));
      svg.appendChild(sign);
      box.appendChild(svg);
    } else {
      // 图形
      const w = el.w, h = el.h, sw = el.sw || 0.5;
      const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: '100%', preserveAspectRatio: 'none' });
      svg.style.display = 'block'; svg.style.overflow = 'visible';
      if (el.type === 'arrow') {
        const hl = Math.min(w * 0.4, Math.max(h, sw * 4));
        svg.appendChild(svgEl('path', { d: `M0,${h / 2}H${w - hl * 0.9}`, stroke: el.color || '#000', 'stroke-width': sw, fill: 'none' }));
        svg.appendChild(svgEl('path', { d: `M${w - hl},0L${w},${h / 2}L${w - hl},${h}Z`, fill: el.color || '#000' }));
      } else {
        svg.appendChild(svgEl('path', { d: M.shapePath(el.type, w, h, sw, el.r), fill: el.fill ? el.fillColor || el.color || '#000' : 'none', stroke: el.fill && el.noStroke ? 'none' : el.color || '#000', 'stroke-width': sw, 'stroke-linejoin': 'miter', 'vector-effect': 'none' }));
      }
      box.appendChild(svg);
    }
    return box;
  };

  // 图片调节：亮度、对比度、饱和度、黑白、反相用 CSS 滤镜；二值化（只剩纯黑纯白）用一个内嵌的 SVG 滤镜
  M.IMG_ADJ = { bri: 100, con: 100, sat: 100 };
  M.imgFilter = (el) => {
    const parts = [];
    if (el.bri != null && el.bri !== 100) parts.push(`brightness(${el.bri / 100})`);
    if (el.con != null && el.con !== 100) parts.push(`contrast(${el.con / 100})`);
    if (el.sat != null && el.sat !== 100) parts.push(`saturate(${el.sat / 100})`);
    if (el.gray) parts.push('grayscale(1) contrast(1.4)');
    if (el.inv) parts.push('invert(1)');
    let svg = null;
    if (el.thr != null && el.thr !== false) {
      const id = 'thr-' + M.uid(), t = Math.max(0.01, Math.min(0.99, (+el.thr || 50) / 100)), S2 = 60;
      svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      const ch = (c) => `<feFunc${c} type="linear" slope="${S2}" intercept="${-S2 * t}"/>`;
      svg.innerHTML = `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${ch('R')}${ch('G')}${ch('B')}</feComponentTransfer></filter>`;
      parts.push(`url(#${id})`);
    }
    return { css: parts.join(' '), svg };
  };

  // 渲染整个唛头到容器（容器需 position:relative）
  M.renderMark = (doc, ctx, container) => {
    container.innerHTML = '';
    const mk = doc.mark;
    if (mk.border && mk.border.on) {
      const b = document.createElement('div');
      b.style.cssText = `position:absolute;inset:0;border:${(mk.border.width || 0.6) * ctx.k}${ctx.u} solid #000;border-radius:${(mk.border.radius || 0) * ctx.k}${ctx.u};pointer-events:none;box-sizing:border-box;`;
      container.appendChild(b);
    }
    const nodes = {};
    doc.els.forEach((el) => {
      const n = M.renderEl(el, ctx);
      nodes[el.id] = n;
      container.appendChild(n);
    });
    return nodes;
  };

  // 文字框自动测量（编辑器里渲染后调用），返回是否有尺寸变化
  M.measureText = (doc, nodes, k) => {
    let changed = false;
    doc.els.forEach((el) => {
      if (el.type !== 'text') return;
      const n = nodes[el.id];
      if (!n || !n._inner) return;
      const kk = n._tk || k, iw = n._inner.offsetWidth / kk, ih = n._inner.offsetHeight / kk;
      if (!iw && !ih) return;
      let w = el.w, h = el.h;
      if (el.vertical) { if (el.autoW) w = M.r2(iw * n._sx); h = M.r2(ih); }
      else { if (el.autoW) w = M.r2(iw * n._sx); h = M.r2(ih); }
      if (Math.abs(w - el.w) > 0.05 || Math.abs(h - el.h) > 0.05) {
        el.w = w; el.h = h; changed = true;
        n.style.width = w * k + 'px'; n.style.height = h * k + 'px';
      }
    });
    return changed;
  };

  // 旋转后的外接矩形
  M.aabb = (el) => {
    const rot = ((el.rot || 0) * Math.PI) / 180;
    if (!rot) return { x: el.x, y: el.y, w: el.w, h: el.h };
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    const w = el.w * c + el.h * s, h = el.w * s + el.h * c;
    const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  };
  M.unionBox = (els) => {
    if (!els.length) return null;
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    els.forEach((e) => { const b = M.aabb(e); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); });
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  };
})();
