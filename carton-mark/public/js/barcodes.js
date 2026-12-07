// 条形码编码：EAN-13 / EAN-8 / UPC-A / ITF-14 / Code 128 / Code 39
// 每种编码返回 { ok, bits: '1010…'（1 = 条，0 = 空，每位一个单位宽）, qL, qR（左右留白单位数）, tall(i), text, msg }
(function () {
  'use strict';
  const M = window.M;

  M.BARCODE_TYPES = [
    { id: 'ean13', t: 'EAN-13', note: '商品条码，12 或 13 位数字' },
    { id: 'ean8', t: 'EAN-8', note: '短商品条码，7 或 8 位数字' },
    { id: 'upca', t: 'UPC-A', note: '北美商品条码，11 或 12 位数字' },
    { id: 'itf14', t: 'ITF-14', note: '外箱条码，13 或 14 位数字' },
    { id: 'code128', t: 'Code 128', note: '英文、数字、符号都可以' },
    { id: 'code39', t: 'Code 39', note: '大写字母、数字和 - . $ / + % 空格' },
    { id: 'gs1128', t: 'GS1-128', note: '物流标签（SSCC 等），写成 (00)… (02)…(37)…' },
  ];

  // GTIN 校验位（EAN-8 / EAN-13 / UPC-A / ITF-14 通用）：从右往左 3、1、3、1… 加权
  const gtinCheck = (body) => {
    let s = 0;
    for (let i = 0; i < body.length; i++) s += +body[body.length - 1 - i] * (i % 2 === 0 ? 3 : 1);
    return (10 - (s % 10)) % 10;
  };
  // 取数字、补校验位；位数不对时给出原因
  function gtin(raw, n, name) {
    const d = String(raw || '').replace(/\s/g, '');
    if (/\D/.test(d)) return { ok: false, msg: `${name} 只能是数字，现在里面有“${d.replace(/\d/g, '').slice(0, 4)}”。` };
    if (d.length !== n - 1 && d.length !== n) return { ok: false, msg: `${name} 需要 ${n - 1} 或 ${n} 位数字，现在是 ${d.length} 位。` };
    const body = d.slice(0, n - 1), c = gtinCheck(body), full = body + c;
    let msg = `校验位 ${c}，完整号码 ${full}。`;
    if (d.length === n && d[n - 1] !== String(c)) msg = `第 ${n} 位应为 ${c}，已按正确校验位生成 ${full}。`;
    return { ok: true, full, msg };
  }

  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
  const R = L.map((x) => x.replace(/./g, (b) => (b === '1' ? '0' : '1')));
  const P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

  function ean13(raw) {
    const g = gtin(raw, 13, 'EAN-13'); if (!g.ok) return g;
    const f = g.full, p = P[+f[0]];
    let bits = '101';
    for (let i = 1; i <= 6; i++) bits += (p[i - 1] === 'L' ? L : G)[+f[i]];
    bits += '01010';
    for (let i = 7; i <= 12; i++) bits += R[+f[i]];
    bits += '101';
    return { ok: true, msg: g.msg, full: f, bits, qL: 11, qR: 7, tall: (i) => i < 3 || (i >= 45 && i < 50) || i >= 92, text: 'ean13' };
  }
  function ean8(raw) {
    const g = gtin(raw, 8, 'EAN-8'); if (!g.ok) return g;
    const f = g.full;
    let bits = '101';
    for (let i = 0; i < 4; i++) bits += L[+f[i]];
    bits += '01010';
    for (let i = 4; i < 8; i++) bits += R[+f[i]];
    bits += '101';
    return { ok: true, msg: g.msg, full: f, bits, qL: 7, qR: 7, tall: (i) => i < 3 || (i >= 31 && i < 36) || i >= 64, text: 'ean8' };
  }
  function upca(raw) {
    const g = gtin(raw, 12, 'UPC-A'); if (!g.ok) return g;
    const e = ean13('0' + g.full);
    // UPC-A：首尾两个数字的条也加长
    return Object.assign(e, { msg: g.msg, full: g.full, qL: 9, qR: 9, tall: (i) => i < 10 || (i >= 45 && i < 50) || i >= 85, text: 'upca' });
  }

  // 宽窄条：窄 = 2 单位，宽 = 5 单位（宽窄比 2.5）
  const NW = { n: 2, w: 5 };
  const ITF = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];
  function itf14(raw) {
    const g = gtin(raw, 14, 'ITF-14'); if (!g.ok) return g;
    const f = g.full;
    let bits = '';
    const put = (bar, w) => { bits += (bar ? '1' : '0').repeat(NW[w]); };
    put(1, 'n'); put(0, 'n'); put(1, 'n'); put(0, 'n');
    for (let i = 0; i < 14; i += 2) {
      const a = ITF[+f[i]], b = ITF[+f[i + 1]];
      for (let k = 0; k < 5; k++) { put(1, a[k]); put(0, b[k]); }
    }
    put(1, 'w'); put(0, 'n'); put(1, 'n');
    const label = `${f[0]} ${f.slice(1, 3)} ${f.slice(3, 8)} ${f.slice(8, 13)} ${f[13]}`;
    return { ok: true, msg: g.msg, full: f, bits, qL: 20, qR: 20, tall: () => false, text: 'center', label, bearer: true };
  }

  const C128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
  function code128(raw) {
    const s = String(raw == null ? '' : raw);
    if (!s) return { ok: false, msg: 'Code 128 内容是空的。' };
    const bad = s.split('').find((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) > 126);
    if (bad) return { ok: false, msg: `Code 128 只支持英文、数字和常用符号，不支持“${bad}”。中文请用二维码。` };
    const run = (p) => { let j = p; while (j < s.length && s[j] >= '0' && s[j] <= '9') j++; return j - p; };
    const codes = [];
    let i = 0, set;
    const r0 = run(0);
    if (r0 >= 4 && (r0 === s.length ? r0 % 2 === 0 || r0 >= 4 : true)) { set = 'C'; codes.push(105); }
    else { set = 'B'; codes.push(104); }
    while (i < s.length) {
      if (set === 'C') {
        if (run(i) >= 2) { codes.push(+s.substr(i, 2)); i += 2; }
        else { codes.push(100); set = 'B'; }
      } else {
        let r = run(i);
        if (r >= 6 || (r >= 4 && i + r === s.length)) {
          if (r % 2 === 1) { codes.push(s.charCodeAt(i) - 32); i++; }
          codes.push(99); set = 'C';
        } else { codes.push(s.charCodeAt(i) - 32); i++; }
      }
    }
    let sum = codes[0];
    for (let k = 1; k < codes.length; k++) sum += codes[k] * k;
    codes.push(sum % 103, 106);
    let bits = '';
    codes.forEach((c) => C128[c].split('').forEach((w, k) => (bits += (k % 2 === 0 ? '1' : '0').repeat(+w))));
    return { ok: true, msg: `${s.length} 个字符，${codes.length - 3} 个码字。`, full: s, bits, qL: 10, qR: 10, tall: () => false, text: 'center', label: s };
  }

  const C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn', $: 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn' };
  function code39(raw) {
    const s = String(raw == null ? '' : raw).toUpperCase();
    if (!s) return { ok: false, msg: 'Code 39 内容是空的。' };
    const bad = s.split('').find((c) => !C39[c] || c === '*');
    if (bad) return { ok: false, msg: `Code 39 不支持“${bad}”，只能用大写字母、数字和 - . $ / + % 空格。` };
    let bits = '';
    ('*' + s + '*').split('').forEach((c, ci) => {
      if (ci) bits += '0'.repeat(NW.n);
      C39[c].split('').forEach((w, k) => (bits += (k % 2 === 0 ? '1' : '0').repeat(NW[w])));
    });
    return { ok: true, msg: `${s.length} 个字符。`, full: s, bits, qL: 20, qR: 20, tall: () => false, text: 'center', label: s };
  }

  // ---------- GS1-128：Code 128 + FNC1，内容写成 (AI)数据(AI)数据 ----------
  // 固定长度的 AI（数据位数）；其余的是变长，后面还有内容时要加 FNC1 分隔
  const AI_FIX = { '00': 18, '01': 14, '02': 14, '03': 14, '04': 16, '11': 6, '12': 6, '13': 6, '14': 6, '15': 6, '16': 6, '17': 6, '18': 6, '19': 6, '20': 2, '31': 10, '32': 10, '33': 10, '34': 10, '35': 10, '36': 10, '41': 16 };
  const AI_CHECK = { '00': 18, '01': 14, '02': 14 }; // 最后一位是校验位，少写一位时自动补上
  function gs1128(raw) {
    const s = String(raw == null ? '' : raw).replace(/\s/g, '');
    if (!s) return { ok: false, msg: 'GS1-128 内容是空的。' };
    const parts = []; const re = /\((\d{2,4})\)([^()]*)/g; let m, last = 0;
    while ((m = re.exec(s))) { if (m.index !== last) break; parts.push({ ai: m[1], v: m[2] }); last = re.lastIndex; }
    if (!parts.length || last !== s.length) return { ok: false, msg: 'GS1-128 要写成 (AI)数据 的格式，比如 (00)123456789012345675 或 (02)06901234567892(37)24。' };
    const notes = [];
    for (const p of parts) {
      const n = AI_FIX[p.ai.slice(0, 2)];
      if (AI_CHECK[p.ai]) {
        if (/\D/.test(p.v)) return { ok: false, msg: `(${p.ai}) 只能是数字。` };
        if (p.v.length === AI_CHECK[p.ai] - 1) { p.v += gtinCheck(p.v); notes.push(`(${p.ai}) 已补校验位 ${p.v.slice(-1)}`); }
        else if (p.v.length === AI_CHECK[p.ai]) { const c = gtinCheck(p.v.slice(0, -1)); if (String(c) !== p.v.slice(-1)) { p.v = p.v.slice(0, -1) + c; notes.push(`(${p.ai}) 校验位应为 ${c}，已改正`); } }
      }
      if (n && p.v.length !== n) return { ok: false, msg: `(${p.ai}) 需要 ${n} 位，现在是 ${p.v.length} 位。` };
      if (!n && !p.v) return { ok: false, msg: `(${p.ai}) 后面没有内容。` };
    }
    // 组成码字序列：F = FNC1
    const seq = ['F'];
    parts.forEach((p, i) => {
      (p.ai + p.v).split('').forEach((c) => seq.push(c));
      if (!AI_FIX[p.ai.slice(0, 2)] && i < parts.length - 1) seq.push('F');
    });
    const isD = (j) => j < seq.length && seq[j] !== 'F' && seq[j] >= '0' && seq[j] <= '9';
    const run = (j) => { let k = j; while (isD(k)) k++; return k - j; };
    const codes = [105, 102]; let set = 'C', i = 1;
    while (i < seq.length) {
      if (seq[i] === 'F') { codes.push(102); i++; continue; }
      if (set === 'C') {
        if (run(i) >= 2) { codes.push(+(seq[i] + seq[i + 1])); i += 2; }
        else { codes.push(100); set = 'B'; }
      } else {
        const r = run(i);
        if (r >= 4 && r % 2 === 0) { codes.push(99); set = 'C'; }
        else { const ch = seq[i].charCodeAt(0); if (ch < 32 || ch > 126) return { ok: false, msg: `GS1-128 不支持“${seq[i]}”。` }; codes.push(ch - 32); i++; }
      }
    }
    let sum = codes[0];
    for (let k = 1; k < codes.length; k++) sum += codes[k] * k;
    codes.push(sum % 103, 106);
    let bits = '';
    codes.forEach((c) => C128[c].split('').forEach((w, k) => (bits += (k % 2 === 0 ? '1' : '0').repeat(+w))));
    const label = parts.map((p) => `(${p.ai})${p.v}`).join('');
    return { ok: true, msg: (notes.length ? notes.join('；') + '。' : '') + `${parts.length} 段数据。`, full: label, bits, qL: 10, qR: 10, tall: () => false, text: 'center', label, fixed: !!notes.length };
  }
  // SSCC-18：扩展位 + 厂商代码 + 流水号，自动算校验位（供 {SSCC} 之类的字段用）
  M.ssccCheck = (body17) => gtinCheck(String(body17));

  // ---------- Data Matrix（ECC 200）----------
  // [行, 列, 数据码字, 纠错码字, 数据区高, 数据区宽, 交错块数]
  const DM_SIZES = [
    [10, 10, 3, 5, 8, 8, 1], [12, 12, 5, 7, 10, 10, 1], [14, 14, 8, 10, 12, 12, 1], [16, 16, 12, 12, 14, 14, 1],
    [18, 18, 18, 14, 16, 16, 1], [20, 20, 22, 18, 18, 18, 1], [22, 22, 30, 20, 20, 20, 1], [24, 24, 36, 24, 22, 22, 1],
    [26, 26, 44, 28, 24, 24, 1], [32, 32, 62, 36, 14, 14, 1], [36, 36, 86, 42, 16, 16, 1], [40, 40, 114, 48, 18, 18, 1],
    [44, 44, 144, 56, 20, 20, 1], [48, 48, 174, 68, 22, 22, 1], [52, 52, 204, 84, 24, 24, 2], [64, 64, 280, 112, 14, 14, 2],
    [72, 72, 368, 144, 16, 16, 4], [80, 80, 456, 192, 18, 18, 4], [88, 88, 576, 224, 20, 20, 4], [96, 96, 696, 272, 22, 22, 4],
    [104, 104, 816, 336, 24, 24, 6],
  ];
  // GF(256)，本原多项式 x^8+x^5+x^3+x^2+1（301）
  const GF_EXP = new Array(512), GF_LOG = new Array(256);
  (() => { let x = 1; for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 256) x ^= 301; } for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]; })();
  const gmul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);
  function rsEcc(data, n) {
    // 生成多项式 (x - 2^1)(x - 2^2)…(x - 2^n)
    let g = [1];
    for (let i = 1; i <= n; i++) { const ng = new Array(g.length + 1).fill(0); g.forEach((c, j) => { ng[j] ^= c; ng[j + 1] ^= gmul(c, GF_EXP[i]); }); g = ng; }
    const r = new Array(n).fill(0);
    data.forEach((d) => { const f = d ^ r[0]; r.shift(); r.push(0); for (let j = 0; j < n; j++) r[j] ^= gmul(f, g[j + 1]); });
    return r;
  }
  // ASCII 编码：两位数字合成一个码字；GS1 时 FNC1 = 232
  function dmEncode(text, gs1) {
    const cw = [];
    let seq;
    if (gs1) {
      const s = String(text).replace(/\s/g, ''), parts = []; const re = /\((\d{2,4})\)([^()]*)/g; let m, last = 0;
      while ((m = re.exec(s))) { if (m.index !== last) break; parts.push({ ai: m[1], v: m[2] }); last = re.lastIndex; }
      if (!parts.length || last !== s.length) return { err: 'GS1 DataMatrix 要写成 (AI)数据，比如 (01)06901234567892(10)LOT1' };
      for (const p of parts) if (AI_CHECK[p.ai] && /^\d+$/.test(p.v)) { if (p.v.length === AI_CHECK[p.ai] - 1) p.v += gtinCheck(p.v); else if (p.v.length === AI_CHECK[p.ai]) p.v = p.v.slice(0, -1) + gtinCheck(p.v.slice(0, -1)); }
      seq = ['F'];
      parts.forEach((p, i) => { (p.ai + p.v).split('').forEach((c) => seq.push(c)); if (!AI_FIX[p.ai.slice(0, 2)] && i < parts.length - 1) seq.push('F'); });
      seq = seq.map((c) => (c === 'F' ? 'F' : c.charCodeAt(0)));
    } else seq = Array.from(new TextEncoder().encode(String(text)));
    for (let i = 0; i < seq.length; i++) {
      const c = seq[i];
      if (c === 'F') { cw.push(232); continue; }
      const n = seq[i + 1];
      if (c >= 48 && c <= 57 && typeof n === 'number' && n >= 48 && n <= 57) { cw.push(130 + (c - 48) * 10 + (n - 48)); i++; }
      else if (c < 128) cw.push(c + 1);
      else { cw.push(235, c - 127); }
    }
    return { cw };
  }
  function dmPlace(nrow, ncol, cw) {
    const a = new Int8Array(nrow * ncol).fill(-1);
    const mod = (row, col, chr, bit) => {
      if (row < 0) { row += nrow; col += 4 - ((nrow + 4) % 8); }
      if (col < 0) { col += ncol; row += 4 - ((ncol + 4) % 8); }
      a[row * ncol + col] = (cw[chr - 1] >> (8 - bit)) & 1;
    };
    const utah = (r, c, ch) => { mod(r - 2, c - 2, ch, 1); mod(r - 2, c - 1, ch, 2); mod(r - 1, c - 2, ch, 3); mod(r - 1, c - 1, ch, 4); mod(r - 1, c, ch, 5); mod(r, c - 2, ch, 6); mod(r, c - 1, ch, 7); mod(r, c, ch, 8); };
    const c1 = (ch) => { mod(nrow - 1, 0, ch, 1); mod(nrow - 1, 1, ch, 2); mod(nrow - 1, 2, ch, 3); mod(0, ncol - 2, ch, 4); mod(0, ncol - 1, ch, 5); mod(1, ncol - 1, ch, 6); mod(2, ncol - 1, ch, 7); mod(3, ncol - 1, ch, 8); };
    const c2 = (ch) => { mod(nrow - 3, 0, ch, 1); mod(nrow - 2, 0, ch, 2); mod(nrow - 1, 0, ch, 3); mod(0, ncol - 4, ch, 4); mod(0, ncol - 3, ch, 5); mod(0, ncol - 2, ch, 6); mod(0, ncol - 1, ch, 7); mod(1, ncol - 1, ch, 8); };
    const c3 = (ch) => { mod(nrow - 3, 0, ch, 1); mod(nrow - 2, 0, ch, 2); mod(nrow - 1, 0, ch, 3); mod(0, ncol - 2, ch, 4); mod(0, ncol - 1, ch, 5); mod(1, ncol - 1, ch, 6); mod(2, ncol - 1, ch, 7); mod(3, ncol - 1, ch, 8); };
    const c4 = (ch) => { mod(nrow - 1, 0, ch, 1); mod(nrow - 1, ncol - 1, ch, 2); mod(0, ncol - 3, ch, 3); mod(0, ncol - 2, ch, 4); mod(0, ncol - 1, ch, 5); mod(1, ncol - 3, ch, 6); mod(1, ncol - 2, ch, 7); mod(1, ncol - 1, ch, 8); };
    let ch = 1, row = 4, col = 0;
    do {
      if (row === nrow && col === 0) c1(ch++);
      if (row === nrow - 2 && col === 0 && ncol % 4) c2(ch++);
      if (row === nrow - 2 && col === 0 && ncol % 8 === 4) c3(ch++);
      if (row === nrow + 4 && col === 2 && !(ncol % 8)) c4(ch++);
      do { if (row < nrow && col >= 0 && a[row * ncol + col] === -1) utah(row, col, ch++); row -= 2; col += 2; } while (row >= 0 && col < ncol);
      row += 1; col += 3;
      do { if (row >= 0 && col < ncol && a[row * ncol + col] === -1) utah(row, col, ch++); row += 2; col -= 2; } while (row < nrow && col >= 0);
      row += 3; col += 1;
    } while (row < nrow || col < ncol);
    // 右下角没用到的 2×2：固定图案
    if (a[nrow * ncol - 1] === -1) { a[nrow * ncol - 1] = 1; a[(nrow - 1) * ncol - 2] = 1; a[nrow * ncol - 2] = 0; a[(nrow - 1) * ncol - 1] = 0; }
    return a;
  }
  M.dataMatrix = (text, gs1) => {
    if (!String(text || '').length) return { ok: false, msg: 'DataMatrix 内容是空的' };
    const enc = dmEncode(text, gs1);
    if (enc.err) return { ok: false, msg: enc.err };
    const data = enc.cw;
    const sz = DM_SIZES.find((x) => x[2] >= data.length);
    if (!sz) return { ok: false, msg: `内容太长（${data.length} 个码字），DataMatrix 最多放 816 个` };
    const [rows, cols, nd, ne, rr, rc, blocks] = sz;
    const cw = data.slice();
    // 补齐：第一个补 129，后面按位置打乱
    if (cw.length < nd) cw.push(129);
    while (cw.length < nd) { const pos = cw.length + 1; let v = 129 + ((149 * pos) % 253) + 1; if (v > 254) v -= 254; cw.push(v); }
    // 纠错：分块交错
    const epb = ne / blocks, ecc = new Array(ne);
    for (let b = 0; b < blocks; b++) {
      const bd = cw.filter((_, i) => i % blocks === b), be = rsEcc(bd, epb);
      be.forEach((e, j) => (ecc[j * blocks + b] = e));
    }
    const all = cw.concat(ecc);
    const vR = (rows - 2 * (rows / (rr + 2))) / rr, hR = (cols - 2 * (cols / (rc + 2))) / rc;
    const nrow = vR * rr, ncol = hR * rc, mp = dmPlace(nrow, ncol, all);
    const grid = new Uint8Array(rows * cols);
    for (let vr = 0; vr < vR; vr++) for (let hr = 0; hr < hR; hr++) {
      const R0 = vr * (rr + 2), C0 = hr * (rc + 2);
      for (let y = 0; y < rr + 2; y++) for (let x = 0; x < rc + 2; x++) {
        let v;
        if (x === 0 || y === rr + 1) v = 1;
        else if (y === 0) v = x % 2 === 0 ? 1 : 0;
        else if (x === rc + 1) v = y % 2 === 1 ? 1 : 0;
        else v = mp[(vr * rr + y - 1) * ncol + hr * rc + x - 1] === 1 ? 1 : 0;
        grid[(R0 + y) * cols + C0 + x] = v;
      }
    }
    return { ok: true, rows, cols, isDark: (r, c) => grid[r * cols + c] === 1, msg: `${rows} × ${cols} 个码点，${data.length}/${nd} 个数据码字` };
  };

  const ENC = { ean13, ean8, upca, itf14, code128, code39, gs1128 };
  M.barcode = (fmt, raw) => (ENC[fmt] || ean13)(raw);
  // 兼容旧代码
  M.ean13 = (raw) => ean13(raw);
})();
