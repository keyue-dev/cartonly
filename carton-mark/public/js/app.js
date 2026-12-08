// Cartonly · 界面与交互
(function () {
  'use strict';
  const M = window.M;
  const $ = (s) => document.querySelector(s);
  const PXMM = M.PX_PER_MM;
  // 桌面版（Electron）和 Windows：快捷键写法、数据位置的说法跟着换
  const DESK = !!(window.cartonly && window.cartonly.desktop);
  const LocalFiles = window.cartonly?.files;
  window.cartonly?.onWindowExpanded?.((expanded) => document.documentElement.classList.toggle('window-expanded', expanded));
  const DESK_PRINT = DESK && !!window.cartonly.printLabels;
  if (DESK && window.cartonly.platform === 'win32') document.documentElement.classList.add('windows-titlebar');
  const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const TXT = (s) => {
    s = String(s);
    if (!IS_MAC && /[⌘⌥⇧]/.test(s)) s = s.replace(/⇧⌘/g, 'Ctrl+Shift+').replace(/⌥⌘/g, 'Ctrl+Alt+').replace(/⌘/g, 'Ctrl+').replace(/⌥/g, 'Alt+').replace(/⇧/g, 'Shift+');
    if (DESK && /软路由|所有电脑共用/.test(s)) s = s.replace(/已连接软路由，?/g, '').replace(/软路由/g, '本机').replace(/[，,]?所有电脑共用/g, '');
    return s;
  };
  const TXT_ATTR = { title: 1, 'data-tip': 1, 'aria-label': 1, placeholder: 1 };
  // 页面里写死的提示（index.html）也换一遍
  if (!IS_MAC || DESK) {
    document.querySelectorAll('[title],[data-tip],[aria-label],[placeholder]').forEach((n) => Object.keys(TXT_ATTR).forEach((a) => { const v = n.getAttribute(a); if (v) { const t = TXT(v); if (t !== v) n.setAttribute(a, t); } }));
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let tn;
    while ((tn = w.nextNode())) { const t = TXT(tn.nodeValue); if (t !== tn.nodeValue) tn.nodeValue = t; }
  }

  // ---------------- 小工具 ----------------
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') e[k] = v;
      else e.setAttribute(k, v === true ? '' : TXT_ATTR[k] ? TXT(v) : v);
    }
    if (tag === 'select') e.appendChild(h('button', { type: 'button' }, h('selectedcontent')));
    kids.flat(Infinity).forEach((c) => { if (c == null || c === false) return; e.appendChild(typeof c === 'object' ? c : document.createTextNode(TXT(c))); });
    return e;
  }
  const ICONS = {
    vt: '<rect x="36" y="36" width="184" height="184" rx="14"/><path d="M76 80h104M76 112h68"/>',
    vm: '<rect x="36" y="36" width="184" height="184" rx="14"/><path d="M76 112h104M76 144h68"/>',
    vb: '<rect x="36" y="36" width="184" height="184" rx="14"/><path d="M76 144h104M76 176h68"/>',
    wauto: '<path d="M100 96h56M100 128h56M100 160h36"/><path d="M64 96 32 128l32 32M192 96l32 32-32 32"/>',
    wfix: '<path d="M84 96h88M84 128h88M84 160h56"/><path d="M40 52v152M216 52v152"/>',
    wmAuto: '<path d="M44 212 100 60h16l56 152M68 156h80"/><path d="M204 36v48M180 60h48"/>',
    wmAxis: '<path d="M40 88h176M40 168h176"/><circle cx="92" cy="88" r="20"/><circle cx="164" cy="168" r="20"/>',
    wmScale: '<path d="M24 128h56M56 100l28 28-28 28M232 128h-56M200 100l-28 28 28 28"/><path d="M128 64v128"/>',
    alSel: '<path d="M28 52h200" stroke-dasharray="14 16"/><rect x="48" y="52" width="60" height="80" rx="8"/><rect x="148" y="52" width="60" height="140" rx="8"/>',
    alMark: '<rect x="28" y="28" width="200" height="200" rx="12"/><rect x="72" y="72" width="64" height="64" rx="6"/>',
    pgLand: '<rect x="24" y="64" width="208" height="128" rx="12"/>',
    pgPort: '<rect x="64" y="24" width="128" height="208" rx="12"/>',
    specMany: '<rect x="28" y="100" width="112" height="112" rx="10"/><path d="M76 100V64h112v112h-48"/><path d="M124 64V32h104v104h-40"/>',
    fillPg: '<rect x="28" y="28" width="200" height="200" rx="10"/><path d="M60 60h56v56H60zM140 60h56v56h-56zM60 140h56v56H60zM140 140h56v56h-56z"/>',
    cutNone: '<rect x="60" y="60" width="136" height="136" rx="6"/><path d="M36 220 220 36"/>',
    cutCorner: '<path d="M28 72h40M72 28v40M188 28v40M188 72h40M28 184h40M72 188v40M188 184h40M188 188v40"/><rect x="88" y="88" width="80" height="80" rx="4" opacity=".45"/>',
    cutDash: '<rect x="44" y="44" width="168" height="168" stroke-dasharray="22 18"/>',
    ruler: '<rect x="24" y="80" width="208" height="96" rx="8"/><path d="M64 80v32M104 80v48M144 80v32M184 80v48"/>',
    settings: '<path d="M110 20h36l6 22 20 8 20-11 25 25-11 20 8 20 22 6v36l-22 6-8 20 11 20-25 25-20-11-20 8-6 22h-36l-6-22-20-8-20 11-25-25 11-20-8-20-22-6v-36l22-6 8-20-11-20 25-25 20 11 20-8z"/><circle cx="128" cy="128" r="36"/>',
    tsel: '<path d="M60 36 196 132l-62 12 38 66-26 14-38-66-48 40z"/>',
    thand: '<path d="M88 124V60a16 16 0 0 1 32 0v56M120 108V44a16 16 0 0 1 32 0v72M152 116V60a16 16 0 0 1 32 0v84c0 48-28 80-72 80-36 0-52-16-72-48l-28-46a16 16 0 0 1 28-16l20 26V84a16 16 0 0 1 32 0"/>',
    nel: '<rect x="36" y="36" width="76" height="76" rx="8"/><circle cx="182" cy="74" r="38"/><path d="M74 148 112 216H36z"/><path d="M148 152h68M148 184h68M148 216h44"/>',
    nfield: '<path d="M92 40c-24 0-32 12-32 32v24c0 16-8 28-24 32 16 4 24 16 24 32v24c0 20 8 32 32 32M164 40c24 0 32 12 32 32v24c0 16 8 28 24 32-16 4-24 16-24 32v24c0 20-8 32-32 32"/>',
    nmod: '<rect x="36" y="36" width="80" height="80" rx="10"/><rect x="140" y="36" width="80" height="80" rx="10"/><rect x="36" y="140" width="80" height="80" rx="10"/><path d="M180 144v72M144 180h72"/>',
    nlayer: '<path d="m128 36 96 48-96 48-96-48z"/><path d="m32 132 96 48 96-48"/><path d="m32 180 96 48 96-48"/>',
    nspec: '<path d="M128 28 220 76v104l-92 48-92-48V76z"/><path d="m36 76 92 48 92-48M128 124v104"/>',
    nfile: '<path d="M32 72a16 16 0 0 1 16-16h48l24 24h88a16 16 0 0 1 16 16v96a16 16 0 0 1-16 16H48a16 16 0 0 1-16-16z"/>',
    home: '<path d="m32 112 96-80 96 80M56 96v112h48v-56h48v56h48V96"/>',
    document: '<path d="M64 24h88l40 40v160H64zM152 24v48h40M88 120h80m-80 36h64"/>',
    listView: '<path d="M40 64h176M40 128h176M40 192h176"/>',
    clock: '<circle cx="128" cy="128" r="88"/><path d="M128 76v56l36 24"/>',
    more: '<circle cx="64" cy="128" r="6"/><circle cx="128" cy="128" r="6"/><circle cx="192" cy="128" r="6"/>',
    etext: '<path d="M56 60h144M128 60v140"/>',
    evtext: '<path d="M88 40v176M144 48h64M176 48v56M144 136h64M176 136v80"/>',
    eimage: '<rect x="32" y="48" width="192" height="160" rx="14"/><circle cx="92" cy="104" r="16"/><path d="m32 180 56-52 44 40 36-30 56 46"/>',
    trowAbove: '<rect x="40" y="120" width="176" height="96" rx="12"/><path d="M40 168h176M128 120v96"/><path d="M128 32v56M100 60h56"/>',
    trowBelow: '<rect x="40" y="40" width="176" height="96" rx="12"/><path d="M40 88h176M128 40v96"/><path d="M128 168v56M100 196h56"/>',
    tcolLeft: '<rect x="120" y="40" width="96" height="176" rx="12"/><path d="M168 40v176M120 128h96"/><path d="M32 128h56M60 100v56"/>',
    tcolRight: '<rect x="40" y="40" width="96" height="176" rx="12"/><path d="M88 40v176M40 128h96"/><path d="M168 128h56M196 100v56"/>',
    tdelRow: '<rect x="40" y="40" width="176" height="176" rx="14"/><path d="M40 96h176M40 160h176"/><path d="M108 112l40 32M148 112l-40 32"/>',
    tdelCol: '<rect x="40" y="40" width="176" height="176" rx="14"/><path d="M96 40v176M160 40v176"/><path d="M112 108l32 40M144 108l-32 40"/>',
    palette: '<path d="M128 36a92 92 0 0 0 0 184h16a20 20 0 0 0 12-36 14 14 0 0 1 8-25h16a40 40 0 0 0 40-40c0-47-41-83-92-83Z"/><circle cx="74" cy="122" r="6"/><circle cx="105" cy="82" r="6"/><circle cx="153" cy="82" r="6"/><circle cx="185" cy="117" r="6"/>',
    tmergeR: '<rect x="28" y="64" width="200" height="128" rx="14"/><path d="M128 64v28M128 164v28"/><path d="M60 128h40M86 112l16 16-16 16M196 128h-40M170 112l-16 16 16 16"/>',
    tmergeD: '<rect x="64" y="28" width="128" height="200" rx="14"/><path d="M64 128h28M164 128h28"/><path d="M128 60v40M112 86l16 16 16-16M128 196v-40M112 170l16-16 16 16"/>',
    tsplit: '<rect x="28" y="64" width="200" height="128" rx="14"/><path d="M128 64v128"/><path d="M100 128H60M74 112l-16 16 16 16M156 128h40M182 112l16 16-16 16"/>',
    tevenC: '<rect x="32" y="56" width="192" height="144" rx="14"/><path d="M96 56v144M160 56v144"/>',
    tevenR: '<rect x="56" y="32" width="144" height="192" rx="14"/><path d="M56 96h144M56 160h144"/>',
    etable: '<rect x="36" y="48" width="184" height="160" rx="10"/><path d="M36 100h184M36 152h184M104 100v108"/>',
    edm: '<path d="M44 40v172h172"/><path d="M76 40h20M124 40h20M172 40h20M216 60v20M216 108v20M216 156v20"/><path d="M84 88h24v24h-24zM132 120h24v24h-24zM100 152h24v24h-24zM156 72h20v20h-20z"/>',
    eqr: '<rect x="40" y="40" width="64" height="64" rx="4"/><rect x="152" y="40" width="64" height="64" rx="4"/><rect x="40" y="152" width="64" height="64" rx="4"/><path d="M152 152h28v28h-28zM196 196h20v20h-20zM152 204v12M204 152h12"/>',
    ebar: '<path d="M40 56v144M68 56v144M88 56v144M124 56v144M148 56v144M184 56v144M216 56v144"/>',
    erect: '<rect x="36" y="64" width="184" height="128" rx="6"/>',
    eellipse: '<ellipse cx="128" cy="128" rx="94" ry="68"/>',
    etri: '<path d="M128 52 222 204H34z"/>',
    edia: '<path d="M128 34l94 94-94 94-94-94z"/>',
    eline: '<path d="M40 128h176"/>',
    earrow: '<path d="M36 128h176M168 84l44 44-44 44"/>',
    crop: '<path d="M64 24v168h168"/><path d="M24 64h168v168"/>',
    flipx: '<path d="M128 32v192"/><path d="M96 64 40 192h56z"/><path d="M160 64l56 128h-56z" stroke-dasharray="14 12"/>',
    flipy: '<path d="M32 128h192"/><path d="M64 96 192 40v56z"/><path d="M64 160l128 56v-56z" stroke-dasharray="14 12"/>',
    group: '<rect x="32" y="32" width="192" height="192" rx="8" stroke-dasharray="20 16"/><rect x="64" y="64" width="64" height="64" rx="4"/><rect x="128" y="128" width="64" height="64" rx="4"/>',
    ungroup: '<rect x="40" y="40" width="88" height="88" rx="6"/><rect x="128" y="128" width="88" height="88" rx="6"/>',
    undo: '<path d="M80 136 32 88l48-48"/><path d="M32 88h128a64 64 0 0 1 0 128H88"/>',
    redo: '<path d="m176 136 48-48-48-48"/><path d="M224 88H96a64 64 0 0 0 0 128h72"/>',
    al: '<line x1="40" y1="32" x2="40" y2="224"/><rect x="64" y="60" width="128" height="44" rx="6"/><rect x="64" y="152" width="80" height="44" rx="6"/>',
    ach: '<line x1="128" y1="32" x2="128" y2="224"/><rect x="56" y="60" width="144" height="44" rx="6"/><rect x="84" y="152" width="88" height="44" rx="6"/>',
    ar: '<line x1="216" y1="32" x2="216" y2="224"/><rect x="64" y="60" width="128" height="44" rx="6"/><rect x="112" y="152" width="80" height="44" rx="6"/>',
    at: '<line x1="32" y1="40" x2="224" y2="40"/><rect x="60" y="64" width="44" height="128" rx="6"/><rect x="152" y="64" width="44" height="80" rx="6"/>',
    acv: '<line x1="32" y1="128" x2="224" y2="128"/><rect x="60" y="56" width="44" height="144" rx="6"/><rect x="152" y="84" width="44" height="88" rx="6"/>',
    ab: '<line x1="32" y1="216" x2="224" y2="216"/><rect x="60" y="64" width="44" height="128" rx="6"/><rect x="152" y="112" width="44" height="80" rx="6"/>',
    dh: '<line x1="40" y1="40" x2="40" y2="216"/><line x1="216" y1="40" x2="216" y2="216"/><rect x="100" y="76" width="56" height="104" rx="6"/>',
    dv: '<line x1="40" y1="40" x2="216" y2="40"/><line x1="40" y1="216" x2="216" y2="216"/><rect x="76" y="100" width="104" height="56" rx="6"/>',
    rot: '<path d="M184 104h48V56"/><path d="M188.4 192a88 88 0 1 1 1.8-126.2L232 104"/>',
    zin: '<circle cx="112" cy="112" r="80"/><line x1="168" y1="168" x2="224" y2="224"/><line x1="80" y1="112" x2="144" y2="112"/><line x1="112" y1="80" x2="112" y2="144"/>',
    zout: '<circle cx="112" cy="112" r="80"/><line x1="168" y1="168" x2="224" y2="224"/><line x1="80" y1="112" x2="144" y2="112"/>',
    fit: '<polyline points="168 48 208 48 208 88"/><polyline points="88 208 48 208 48 168"/><polyline points="208 168 208 208 168 208"/><polyline points="48 88 48 48 88 48"/>',
    trash: '<line x1="216" y1="56" x2="40" y2="56"/><line x1="104" y1="104" x2="104" y2="168"/><line x1="152" y1="104" x2="152" y2="168"/><path d="M200 56v152a8 8 0 0 1-8 8H64a8 8 0 0 1-8-8V56"/><path d="M168 56V40a16 16 0 0 0-16-16h-48a16 16 0 0 0-16 16v16"/>',
    copy: '<polyline points="168 168 216 168 216 40 88 40 88 88"/><rect x="40" y="88" width="128" height="128"/>',
    lock: '<rect x="40" y="88" width="176" height="128" rx="8"/><path d="M88 88V56a40 40 0 0 1 80 0v32"/>',
    unlock: '<rect x="40" y="88" width="176" height="128" rx="8"/><path d="M88 88V56a40 40 0 0 1 78.4-11.2"/>',
    eye: '<path d="M128 56C48 56 16 128 16 128s32 72 112 72 112-72 112-72-32-72-112-72Z"/><circle cx="128" cy="128" r="40"/>',
    eyeoff: '<line x1="48" y1="40" x2="208" y2="216"/><path d="M154.9 157.5A40 40 0 0 1 101.1 98.5"/><path d="M74 68.6C33.2 89.2 16 128 16 128s32 72 112 72a118 118 0 0 0 54-12.6"/><path d="M208.6 169.1C230.4 149.6 240 128 240 128S208 56 128 56a126 126 0 0 0-20.9 1.7"/>',
    up: '<polyline points="56 152 128 80 200 152"/>',
    down: '<polyline points="200 104 128 176 56 104"/>',
    plus: '<line x1="40" y1="128" x2="216" y2="128"/><line x1="128" y1="40" x2="128" y2="216"/>',
    swap: '<polyline points="176 40 216 80 176 120"/><line x1="40" y1="80" x2="216" y2="80"/><polyline points="80 216 40 176 80 136"/><line x1="216" y1="176" x2="40" y2="176"/>',
    tl: '<line x1="40" y1="64" x2="216" y2="64"/><line x1="40" y1="104" x2="168" y2="104"/><line x1="40" y1="144" x2="216" y2="144"/><line x1="40" y1="184" x2="168" y2="184"/>',
    tc: '<line x1="40" y1="64" x2="216" y2="64"/><line x1="64" y1="104" x2="192" y2="104"/><line x1="40" y1="144" x2="216" y2="144"/><line x1="64" y1="184" x2="192" y2="184"/>',
    tr: '<line x1="40" y1="64" x2="216" y2="64"/><line x1="88" y1="104" x2="216" y2="104"/><line x1="40" y1="144" x2="216" y2="144"/><line x1="88" y1="184" x2="216" y2="184"/>',
    scale: '<polyline points="160 48 208 48 208 96"/><line x1="144" y1="112" x2="208" y2="48"/><polyline points="96 208 48 208 48 160"/><line x1="112" y1="144" x2="48" y2="208"/>',
    nfs: '<polyline points="24 72 24 48 136 48 136 72"/><line x1="80" y1="48" x2="80" y2="208"/><polyline points="152 136 152 112 232 112 232 136"/><line x1="192" y1="112" x2="192" y2="208"/>',
    nlh: '<line x1="104" y1="64" x2="224" y2="64"/><line x1="104" y1="128" x2="224" y2="128"/><line x1="104" y1="192" x2="224" y2="192"/><polyline points="24 88 52 60 80 88"/><polyline points="24 168 52 196 80 168"/><line x1="52" y1="60" x2="52" y2="196"/>',
    nls: '<line x1="32" y1="48" x2="32" y2="208"/><line x1="224" y1="48" x2="224" y2="208"/><polyline points="96 100 68 128 96 156"/><polyline points="160 100 188 128 160 156"/><line x1="68" y1="128" x2="188" y2="128"/>',
    ngy: '<line x1="48" y1="32" x2="208" y2="32"/><line x1="48" y1="224" x2="208" y2="224"/><polyline points="100 96 128 68 156 96"/><polyline points="100 160 128 188 156 160"/><line x1="128" y1="68" x2="128" y2="188"/>',
    nsw: '<line x1="32" y1="72" x2="224" y2="72" stroke-width="10"/><line x1="32" y1="128" x2="224" y2="128" stroke-width="20"/><line x1="32" y1="190" x2="224" y2="190" stroke-width="34"/>',
    nrad: '<path d="M48 216V128a80 80 0 0 1 80-80h88"/>',
    nsafe: '<rect x="40" y="40" width="176" height="176" stroke-dasharray="22 18"/>',
    ncols: '<rect x="32" y="56" width="52" height="144"/><rect x="102" y="56" width="52" height="144"/><rect x="172" y="56" width="52" height="144"/>',
    nrows: '<rect x="56" y="32" width="144" height="52"/><rect x="56" y="102" width="144" height="52"/><rect x="56" y="172" width="144" height="52"/>',
    ndrag: '<polyline points="72 88 32 128 72 168"/><polyline points="184 88 224 128 184 168"/><line x1="32" y1="128" x2="224" y2="128"/>',
    textWidth: '<path d="M76 148 128 48l52 100M95 112h66M40 200h176M64 176l-24 24 24 24M192 176l24 24-24 24"/>',
    printGapX: '<rect x="28" y="65" width="56" height="126" rx="6"/><rect x="172" y="65" width="56" height="126" rx="6"/><path d="M112 128h32"/>',
    printGapY: '<rect x="65" y="28" width="126" height="56" rx="6"/><rect x="65" y="172" width="126" height="56" rx="6"/><path d="M128 112v32"/>',
    marginTop: '<rect x="44" y="44" width="168" height="168" rx="10"/><path d="M68 83h120" stroke-width="26"/>',
    marginBottom: '<rect x="44" y="44" width="168" height="168" rx="10"/><path d="M68 173h120" stroke-width="26"/>',
    marginLeft: '<rect x="44" y="44" width="168" height="168" rx="10"/><path d="M83 68v120" stroke-width="26"/>',
    marginRight: '<rect x="44" y="44" width="168" height="168" rx="10"/><path d="M173 68v120" stroke-width="26"/>',
    passed: '<path d="m48 133 53 53 107-113"/>',
    attention: '<path d="M128 27 234 213H22zM128 91v47M128 174h.1"/>',
    grid: '<rect x="40" y="40" width="176" height="176" rx="8"/><line x1="98.7" y1="40" x2="98.7" y2="216"/><line x1="157.3" y1="40" x2="157.3" y2="216"/><line x1="40" y1="98.7" x2="216" y2="98.7"/><line x1="40" y1="157.3" x2="216" y2="157.3"/>',
    edit: '<path d="M92.7 216H48a8 8 0 0 1-8-8v-44.7a8 8 0 0 1 2.3-5.6l120-120a8 8 0 0 1 11.4 0l44.6 44.6a8 8 0 0 1 0 11.4l-120 120a8 8 0 0 1-5.6 2.3Z"/><line x1="136" y1="64" x2="192" y2="120"/>',
  };
  const ic = (n) => { const s = h('span', { class: 'icon', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 256 256" width="16" height="16" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`; return s; };
  const add = (p, ...k) => { k.flat(Infinity).forEach((c) => { if (c == null || c === false) return; p.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); }); };
  // ---------- 说明文字收进“?”：面板里只留操作，说明鼠标移上去才看 ----------
  // 把 .cap.help 从面板里拿掉，挂到所在区块标题后面的小问号上
  function tidyHelp(root) {
    root.querySelectorAll('.cap.help').forEach((c) => {
      const sec = c.parentElement && c.parentElement.closest('.sec, .mod-cat, .tab-body');
      const txt = c.textContent.trim();
      let head = sec && [...sec.querySelectorAll('.title, .lbl, label.check')].find((x) => !x.closest('.help') && x.closest('.sec, .mod-cat, .tab-body') === sec);
      if (!head && sec && sec.classList.contains('tab-body')) head = sec.querySelector('.title, .lbl');
      if (!head && root.id === 'left-body') head = $('#left-head .title');
      if (!head || !txt) return;
      let hb = head.querySelector(':scope > .hint');
      if (hb) hb.dataset.tip += '\n\n' + txt;
      else { hb = h('span', { class: 'hint', tabindex: '0', role: 'img', 'aria-label': '说明：' + txt, 'data-tip': txt }, '?'); head.appendChild(hb); }
      c.remove();
    });
  }
  const tipBox = h('div', { class: 'tip hidden', role: 'tooltip' });
  document.body.appendChild(tipBox);
  const showTip = (t) => {
    const surface = t.closest('dialog[open]') || document.body;
    if (tipBox.parentElement !== surface) surface.appendChild(tipBox);
    tipBox.textContent = TXT(t.dataset.tip); tipBox.classList.remove('hidden');
    const r = t.getBoundingClientRect(), w = tipBox.offsetWidth, hh = tipBox.offsetHeight;
    let x = Math.min(window.innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)), y = r.bottom + 8;
    if (y + hh > window.innerHeight - 8) y = r.top - hh - 8;
    tipBox.style.left = x + 'px'; tipBox.style.top = y + 'px';
  };
  const hideTip = () => tipBox.classList.add('hidden');
  document.addEventListener('pointerover', (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) showTip(t); });
  document.addEventListener('pointerout', (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t && !t.contains(e.relatedTarget)) hideTip(); });
  document.addEventListener('focusin', (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) showTip(t); });
  document.addEventListener('focusout', hideTip);
  document.addEventListener('scroll', hideTip, true);
  const iconBtn = (n, label, fn, cls) => h('button', { class: 'btn btn-icon ' + (cls || ''), type: 'button', title: label, 'aria-label': label, onClick: fn }, ic(n));

  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = TXT(msg); t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2600); }

  // ---------------- 默认数据 ----------------
  const PAPERS = [
    { id: 'A4', t: 'A4', w: 210, h: 297 }, { id: 'A5', t: 'A5', w: 148, h: 210 }, { id: 'A3', t: 'A3', w: 297, h: 420 },
    { id: 'B5', t: 'B5', w: 176, h: 250 }, { id: 'Letter', t: 'Letter', w: 215.9, h: 279.4 }, { id: 'custom', t: '自定义', w: 210, h: 297 },
  ];
  const A6 = { n: 'A6', w: 148, h: 105 };
  const UNTITLED = '未命名';
  const BOARD_GAP = 24;
  const DEFAULT_MARK_PRESETS = [{ n: 'A4', w: 210, h: 297 }, { n: 'A5', w: 148, h: 210 }, A6, { w: 100, h: 70 }, { w: 100, h: 80 }, { w: 90, h: 60 }, { w: 150, h: 100 }, { w: 70, h: 50 }];
  // ---------------- 设置（保存在软路由上，所有电脑共用） ----------------
  const APP_VERSION = window.cartonly?.version || '2026.11.11';
  const BASE_LAY = { paper: 'A4', pw: 210, ph: 297, orient: 'landscape', margin: { t: 5, r: 5, b: 5, l: 5 }, gap: { x: 6, y: 6 }, mode: 'grid', cols: 2, rows: 2, fit: true, scale: 100, autoRotate: false, center: true, cut: 'none', total: 4, start: 1, pad: 3, step: 1 };
  const DEFAULT_CFG = {
    mark: { w: A6.w, h: A6.h, safe: 3, border: false, bw: 0.6 },
    text: { font: 'roboto', fs: 30, weight: 600, wdth: 100, lh: 1.15, ls: 0 },
    lay: BASE_LAY,
    qrEc: 'M',
    snap: true, snapPx: 6, nudge: 0.5, nudgeBig: 5,
    dateFmt: 'YYYY-MM-DD',
    globals: [{ k: '公司', v: '' }, { k: '电话', v: '' }, { k: '地址', v: '' }],
  };
  const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  function deepMerge(a, b) {
    const o = M.clone(a);
    if (!isObj(b)) return o;
    Object.keys(b).forEach((k) => { o[k] = isObj(o[k]) && isObj(b[k]) ? deepMerge(o[k], b[k]) : M.clone(b[k]); });
    return o;
  }
  let cfgCache = null;
  // 当前生效的设置 = 内置默认值 + 软路由上保存的修改
  function cfg() { return cfgCache || (cfgCache = deepMerge(DEFAULT_CFG, (Store.data.settings || {}).prefs || {})); }
  function applyCfg() {
    cfgCache = null;
    const c = cfg();
    M.textDefaults = c.text; M.qrEcDefault = c.qrEc; M.globals = (c.globals || []).filter((x) => x.k); M.dateFmt = c.dateFmt;
    modCache = null;
  }
  function defaultLay() { return deepMerge(BASE_LAY, cfg().lay); }
  function newDoc(starter) {
    const st = starter || M.STARTERS[0], c = cfg().mark;
    const useDefaultSize = !starter || st.blank;
    const border = st.mark.border ? M.clone(st.mark.border) : { on: !!c.border, width: c.bw || 0.6, radius: 0 };
    return { id: 't' + M.uid(), name: UNTITLED, mark: { w: useDefaultSize ? c.w : st.mark.w, h: useDefaultSize ? c.h : st.mark.h, border, safe: st.mark.safe != null ? st.mark.safe : c.safe }, els: st.make().map((e) => Object.assign(e, { id: M.uid() })), lay: { ...defaultLay(), printMode: 'cartons', cartonPrint: { on: true, count: 1 } } };
  }

  // ---------------- 多面：一个文件里可以有好几面（正唛、侧唛……），每面有自己的尺寸和元素 ----------------
  // position 是画板在文件画布上的毫米坐标，元素坐标仍相对于各自画板。
  function curBoard(d) { const b = d.boards; return b[Math.max(0, Math.min(b.length - 1, d._bi || 0))]; }
  function normDoc(d, bi) {
    if (!d) return d;
    if (!Array.isArray(d.boards) || !d.boards.length) {
      const own = (k) => { const ds = Object.getOwnPropertyDescriptor(d, k); return ds && 'value' in ds ? ds.value : undefined; };
      d.boards = [{ name: '正唛', mark: own('mark') || { w: 100, h: 70 }, els: own('els') || [] }];
    }
    const hasPositions = d.boards.some((b) => Number.isFinite(b.position?.x) && Number.isFinite(b.position?.y));
    let nextX = hasPositions ? Math.max(0, ...d.boards.filter((b) => Number.isFinite(b.position?.x)).map((b) => b.position.x + Number(b.mark?.w || 100) + BOARD_GAP)) : 0;
    let nextY = 0, rowHeight = 0;
    d.boards.forEach((b, i) => {
      if (!b.id) b.id = 'b-legacy-' + d.id + '-' + i;
      if (!b.name) b.name = i ? `第 ${i + 1} 面` : '正唛';
      if (!b.els) b.els = [];
      if (!b.mark) b.mark = { w: 100, h: 70 };
      if (Number.isFinite(b.position?.x) && Number.isFinite(b.position?.y)) return;
      if (!hasPositions && i && i % 3 === 0) { nextX = 0; nextY += rowHeight + BOARD_GAP; rowHeight = 0; }
      b.position = { x: nextX, y: nextY };
      nextX += Number(b.mark.w) + BOARD_GAP;
      rowHeight = Math.max(rowHeight, Number(b.mark.h));
    });
    delete d.mark; delete d.els;
    Object.defineProperty(d, '_bi', { value: Math.max(0, Math.min(d.boards.length - 1, bi || 0)), writable: true, enumerable: false, configurable: true });
    Object.defineProperty(d, 'mark', { get() { return curBoard(this).mark; }, set(v) { curBoard(this).mark = v; }, enumerable: false, configurable: true });
    Object.defineProperty(d, 'els', { get() { return curBoard(this).els; }, set(v) { curBoard(this).els = v; }, enumerable: false, configurable: true });
    return d;
  }
  // 已保存文件（可能是旧格式）的第一面，用于文件列表
  const docBoards = (t) => (t.boards && t.boards.length ? t.boards : [{ name: '正唛', mark: t.mark || { w: 0, h: 0 }, els: t.els || [] }]);

  // ---------------- 状态 ----------------
  const S = {
    doc: null, home: true, hasFile: false, activeFile: null, sel: [], mode: 'design', leftTab: 'layers', zoom: 4, sheetZoom: 0.5,
    specId: null, editingId: null, newTextId: null, tableEdit: null, hoverId: null, clip: null, drag: null, ox: 0, oy: 0,
    savedSnap: '', guides: [], alignToMark: false, collapsedBoards: new Set(), allFieldsOpen: true,
  };
  const H = { undo: [], redo: [] };
  const files = new Map();
  const workspaceStore = window.CartonlyWorkspace;
  const activeTab = () => files.get(S.activeFile);
  const viewKeys = ['specId', 'mode', 'leftTab', 'zoom', 'autoFit', 'sheetZoom', 'tool', 'sel', 'enteredGroup', 'showTok', 'scaleMode', 'collapsedBoards', 'allFieldsOpen'];
  let lastSnap = '';

  function emptyNewText() {
    const el = S.newTextId && getEl(S.newTextId);
    return el && !el.text.trim() ? el : null;
  }
  function snap() {
    const pending = emptyNewText();
    if (!pending) return JSON.stringify(S.doc);
    return JSON.stringify(S.doc, (key, value) => key === 'els' && Array.isArray(value) ? value.filter((el) => el !== pending) : value);
  }
  function checkpoint() {
    const s = snap();
    if (s === lastSnap) return;
    H.undo.push(lastSnap); if (H.undo.length > 200) H.undo.shift();
    H.redo = []; lastSnap = s;
    onDocChanged();
  }
  let cpT;
  function checkpointSoon() { clearTimeout(cpT); cpT = setTimeout(checkpoint, 350); }
  function restoreEditState(snapshot) {
    const doc = normDoc(JSON.parse(snapshot), S.doc._bi);
    const sameBoard = doc.boards.findIndex((board) => board.id === curBoard(S.doc).id);
    if (sameBoard >= 0) doc._bi = sameBoard;
    const project = activeTab()?.project;
    if (project) doc.name = project.name;
    const saved = LocalFiles ? null : Store.data.templates[doc.id];
    if (saved) {
      doc.name = saved.name;
      if (Object.hasOwn(saved, 'folderId')) doc.folderId = saved.folderId;
    }
    return doc;
  }
  function undo() {
    checkpoint();
    if (!H.undo.length) return;
    H.redo.push(lastSnap); S.doc = restoreEditState(H.undo.pop()); lastSnap = snap(); S.cropId = null;
    S.editingId = null; S.newTextId = null; S.textSel = null; // 正在编辑文字时撤销：先退出编辑，画面才会重画
    S.sel = S.sel.filter((id) => S.doc.els.some((e) => e.id === id));
    renderAll(); onDocChanged();
  }
  function redo() {
    if (!H.redo.length) return;
    H.undo.push(lastSnap); S.doc = restoreEditState(H.redo.pop()); lastSnap = snap(); S.cropId = null;
    S.editingId = null; S.newTextId = null; S.textSel = null; // 正在编辑文字时撤销：先退出编辑，画面才会重画
    S.sel = S.sel.filter((id) => S.doc.els.some((e) => e.id === id));
    renderAll(); onDocChanged();
  }
  function onDocChanged() {
    if (S.moduleEdit) { renderSaveState(); return; }
    keepDraft();
    renderSaveState();
  }
  function keepDraft() {
    const tab = captureActiveTab();
    if (tab) persistDraft(tab, snap());
    return persistWorkspace() && [...files.values()].every((file) => !file.draftText || file.durable);
  }
  const dirty = () => snap() !== S.savedSnap;

  // 已保存的唛头把当时的箱规、全局字段和日期存在 doc.data 里，之后显示和打印都用这份，不随箱规库变化
  const liveSpec = () => (S.specId && Store.data.specs[S.specId]) || null;
  // 每张唛头可以单独绑一个箱规：board.data = { specId, spec（快照） }。没保存过的文件用箱规库里最新的内容
  const boardSpec = (b, doc = S.doc) => (!b || !b.data ? undefined : (!doc.data && b.data.specId && Store.data.specs[b.data.specId]) || b.data.spec || null);
  const curSpec = () => { const b = S.doc && S.doc.boards ? curBoard(S.doc) : null; const bs = boardSpec(b); if (bs !== undefined) return bs; return S.doc && S.doc.data ? S.doc.data.spec || null : liveSpec(); };
  const today = () => M.formatDate(new Date(), 'YYYY-MM-DD');
  function snapshotData(specId) {
    const sp = specId && Store.data.specs[specId];
    return { specId: specId || null, spec: sp ? M.clone(sp) : null, globals: M.clone(M.globals || []), date: today(), dateFmt: M.dateFmt, at: Date.now() };
  }
  function dataCtx(bi, doc = S.doc, specId = doc === S.doc ? S.specId : files.get(doc?.id)?.view.specId) {
    const dd = doc?.data, vars = doc?.lay?.vars;
    const c = dd ? { spec: dd.spec || null, globals: dd.globals || [], date: dd.date, dateFmt: dd.dateFmt, vars } : { spec: Store.data.specs[specId] || null, vars };
    const b = doc?.boards ? (bi != null ? doc.boards[bi] : curBoard(doc)) : null, bs = boardSpec(b, doc);
    if (bs !== undefined) c.spec = bs;
    return c;
  }
  // 固定的数据和箱规库 / 设置 / 今天不一样了吗
  function dataStale() {
    const dd = S.doc && S.doc.data; if (!dd) return null;
    const strip = (o) => { if (!o) return null; const c = M.clone(o); delete c.updatedAt; delete c.createdAt; return JSON.stringify(c); };
    const out = [];
    if ((dd.specId && Store.data.specs[dd.specId] && strip(Store.data.specs[dd.specId]) !== strip(dd.spec)) || (S.doc.boards || []).some((b) => b.data && b.data.specId && Store.data.specs[b.data.specId] && strip(Store.data.specs[b.data.specId]) !== strip(b.data.spec))) out.push('箱规内容');
    if (JSON.stringify((M.globals || []).filter((x) => x.k)) !== JSON.stringify((dd.globals || []).filter((x) => x.k))) out.push('全局字段');
    if (dd.date !== today() || (dd.dateFmt || M.dateFmt) !== M.dateFmt) out.push('日期');
    return out;
  }
  const getEl = (id) => S.doc.els.find((e) => e.id === id);
  const selEls = () => S.sel.map(getEl).filter(Boolean);
  // ---------- 编组（类似 Figma）：组里的元素带同一个 g；单击选整组，双击 / ⌘ 单击进组选单个 ----------
  const groupMembers = (g) => S.doc.els.filter((e) => e.g === g);
  const pickable = (e) => !e.locked && !e.hidden;
  // 点到一个元素时实际要选中的 id（没进这个组时选整组）
  function selTarget(el) {
    if (!el.g || S.enteredGroup === el.g) return [el.id];
    return groupMembers(el.g).filter(pickable).map((e) => e.id);
  }
  function expandSel(ids) {
    const out = new Set(ids);
    ids.forEach((id) => { const e = getEl(id); if (e && e.g && e.g !== S.enteredGroup) groupMembers(e.g).filter(pickable).forEach((m) => out.add(m.id)); });
    return Array.from(out);
  }
  // 选中的正好是一个完整的组 → 返回组 id
  function selGroup() {
    const els = selEls(); if (els.length < 2) return null;
    const g = els[0].g;
    if (!g || g === S.enteredGroup || !els.every((e) => e.g === g)) return null;
    return groupMembers(g).every((m) => S.sel.includes(m.id) || !pickable(m)) ? g : null;
  }
  // 对齐、等距时的单位：完整选中的组算一个整体
  function selUnits() {
    const els = selEls().filter((e) => !e.locked), units = [], byG = {};
    els.forEach((e) => {
      const whole = e.g && e.g !== S.enteredGroup && groupMembers(e.g).every((m) => S.sel.includes(m.id) || !pickable(m));
      if (whole) { if (!byG[e.g]) units.push((byG[e.g] = [])); byG[e.g].push(e); } else units.push([e]);
    });
    return units;
  }
  // 组里只剩 1 个元素时自动解散
  function cleanGroups(layers = S.doc.els) {
    const n = {};
    layers.forEach((e) => { if (e.g) n[e.g] = (n[e.g] || 0) + 1; });
    layers.forEach((e) => { if (e.g && n[e.g] < 2) delete e.g; });
    if (S.enteredGroup && !n[S.enteredGroup]) S.enteredGroup = null;
  }
  // 复制出来的元素：整组复制的换成新组，组里单个复制的留在原组
  function regroup(copies, always) {
    const map = {};
    copies.forEach((c) => {
      if (!c.g) return;
      if (!map[c.g]) {
        const n = copies.filter((x) => x.g === c.g).length;
        map[c.g] = always || n >= groupMembers(c.g).length ? 'g' + M.uid() : c.g;
      }
      c.g = map[c.g];
    });
    return copies;
  }
  function groupSel() {
    const els = selEls();
    if (els.length < 2) { toast('至少选中 2 个元素才能编组。'); return; }
    const ids = new Set(S.sel), a = S.doc.els, g = 'g' + M.uid();
    // 组员在图层里排到一起，放在最上面那个组员的位置
    const top = Math.max(...a.map((e, i) => (ids.has(e.id) ? i : -1)));
    const pick = a.filter((e) => ids.has(e.id)), rest = a.filter((e) => !ids.has(e.id));
    const before = a.slice(0, top + 1).filter((e) => !ids.has(e.id)).length;
    pick.forEach((e) => { e.g = g; });
    S.doc.els = rest.slice(0, before).concat(pick, rest.slice(before));
    S.enteredGroup = null;
    commitRender(); toast('已编组。双击组里的元素可以单独修改，⇧⌘G 取消编组。');
  }
  function ungroupSel() {
    const gs = new Set(selEls().map((e) => e.g).filter(Boolean));
    if (!gs.size) return;
    S.doc.els.forEach((e) => { if (gs.has(e.g)) delete e.g; });
    S.enteredGroup = null;
    commitRender(); toast('已取消编组');
  }
  const prefs = (() => { try { return JSON.parse(localStorage.getItem('cm.prefs') || '{}'); } catch (e) { return {}; } })();
  function savePrefs() {
    if (S.moduleEdit) return;
    try { localStorage.setItem('cm.prefs', JSON.stringify({ specId: S.specId, docId: S.activeFile, zoom: S.zoom })); } catch (e) {}
    captureActiveTab(); persistWorkspace();
  }

  // ---------------- 存储：软路由 + 本机缓存 ----------------
  const STORE_COLLECTIONS = ['specs', 'templates', 'modules', 'starters', 'folders'];
  const Store = {
    data: { specs: {}, templates: {}, folders: {}, settings: {} },
    online: false,
    pending: (() => { try { return JSON.parse(localStorage.getItem('cm.pending') || '[]'); } catch (e) { return []; } })(),
    cache() { try { localStorage.setItem('cm.cache', JSON.stringify(this.data)); localStorage.setItem('cm.pending', JSON.stringify(this.pending)); } catch (e) {} },
    async load() {
      try {
        const r = await fetch('api/data', { cache: 'no-store' });
        if (!r.ok) throw new Error(r.status);
        const d = await r.json();
        this.data = Object.assign({ settings: {}, trash: {} }, d);
        STORE_COLLECTIONS.forEach((c) => { if (!this.data[c]) this.data[c] = {}; });
        this.online = true;
        await this.flush();
      } catch (e) {
        this.online = false;
        try { const c = JSON.parse(localStorage.getItem('cm.cache') || 'null'); if (c) this.data = c; } catch (e2) {}
        // 未同步的修改也要体现在本机数据里
        STORE_COLLECTIONS.forEach((c) => { if (!this.data[c]) this.data[c] = {}; });
        this.pending.forEach((p) => {
          if (p.op === 'put') this.data[p.coll][p.obj.id] = p.obj;
          else if (p.op === 'del' && p.builtin) this.markBuiltinDeleted(p);
          else if (p.op === 'del') delete this.data[p.coll][p.id];
        });
      }
      this.data.trash = Object.assign(Object.fromEntries(STORE_COLLECTIONS.map((c) => [c, {}])), this.data.trash);
      this.cache(); renderConn();
    },
    async req(method, url, body) {
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    },
    flush() {
      if (!this.flushJob) this.flushJob = (async () => {
        while (this.pending.length) {
          const p = this.pending[0];
          if (p.op === 'put') {
            const saved = await this.req('PUT', `api/${p.coll}/${p.obj.id}`, p.obj);
            if (this.pending.includes(p)) this.data[p.coll][p.obj.id] = saved;
          } else if (p.op === 'settings') await this.req('PUT', 'api/settings', this.data.settings);
          else {
            await this.req('DELETE', `api/${p.coll}/${p.id}`, p.builtin ? { builtin: p.builtin, deletedAt: p.deletedAt } : undefined);
            if (p.builtin && this.pending.includes(p)) this.markBuiltinDeleted(p);
          }
          this.pending = this.pending.filter((op) => op !== p);
        }
        this.cache();
      })().finally(() => { this.flushJob = null; });
      return this.flushJob;
    },
    async put(coll, obj) {
      if (!this.data[coll]) this.data[coll] = {};
      obj = M.clone(obj); obj.updatedAt = Date.now();
      this.data[coll][obj.id] = obj;
      this.pending = this.pending.filter((p) => !(p.coll === coll && (p.obj ? p.obj.id : p.id) === obj.id));
      this.pending.push({ op: 'put', coll, obj });
      this.cache();
      await this.trySync();
    },
    markBuiltinDeleted({ coll, id, builtin, deletedAt }) {
      if (this.data[coll][id]?.removed) return;
      this.data.trash ||= {};
      this.data.trash[coll] ||= {};
      this.data.trash[coll][id] = { ...builtin, deletedAt, recoverableBuiltin: true };
      this.data[coll][id] = { id, builtinKey: builtin.builtinKey, hidden: true, removed: true };
    },
    async del(coll, id, builtin) {
      if (!this.data.trash) this.data.trash = { specs: {}, templates: {}, modules: {}, starters: {} };
      if (!this.data.trash[coll]) this.data.trash[coll] = {};
      const deletion = { op: 'del', coll, id, ...(builtin ? { builtin: M.clone(builtin), deletedAt: Date.now() } : {}) };
      if (builtin) this.markBuiltinDeleted(deletion);
      else {
        if (this.data[coll][id]) this.data.trash[coll][id] = Object.assign(M.clone(this.data[coll][id]), { deletedAt: Date.now() });
        delete this.data[coll][id];
      }
      this.pending = this.pending.filter((p) => !(p.coll === coll && (p.obj ? p.obj.id : p.id) === id));
      this.pending.push(deletion);
      this.cache();
      await this.trySync();
    },
    async putSettings(patch) {
      this.data.settings = Object.assign({}, this.data.settings, patch);
      this.pending = this.pending.filter((p) => p.op !== 'settings');
      this.pending.push({ op: 'settings' });
      this.cache();
      await this.trySync();
    },
    async restore(coll, id) {
      await this.flush();
      const item = await this.req('POST', `api/restore/${coll}/${id}`);
      if (!this.data[coll]) this.data[coll] = {};
      this.data[coll][item.id] = item;
      if (this.data.trash[coll]) delete this.data.trash[coll][id];
      this.cache();
      return item;
    },
    // 彻底删除（只能在连上软路由时做，删了就找不回）
    async purge(coll, id) {
      await this.flush();
      await this.req('DELETE', `api/trash/${coll}/${id}`);
      if (this.data.trash && this.data.trash[coll]) delete this.data.trash[coll][id];
      this.cache();
    },
    async emptyTrash(coll) {
      await this.flush();
      await this.req('DELETE', `api/trash/${coll}`);
      if (this.data.trash) this.data.trash[coll] = {};
      this.cache();
    },
    async trySync() {
      try { await this.flush(); this.online = true; } catch (e) { this.online = false; }
      renderConn();
    },
  };
  setInterval(() => { if (!Store.online || Store.pending.length) Store.trySync(); }, 20000);

  function renderConn() {
    const c = $('#conn');
    const n = Store.pending.length;
    c.className = 'status ' + (Store.online ? 'ok' : 'bad');
    if (DESK) {
      c.lastChild.textContent = Store.online ? (n ? `保存中 ${n}` : '已保存到本机') : '本机保存失败';
      c.title = Store.online ? '数据保存在这台电脑上。' : '保存失败，应用会自动重试。';
    } else {
      c.lastChild.textContent = Store.online ? (n ? `同步中 ${n}` : '已连接软路由') : (n ? `未连接 · ${n} 项待同步` : '未连接 · 数据暂存本机');
      c.title = Store.online ? '箱规和唛头文件保存在软路由上，所有电脑共用。' : '连不上软路由的数据服务。修改先存在这台电脑上，连上后自动同步。';
    }
    c.classList.toggle('hidden', Store.online && !n); // 一切正常时不占位置，只在同步中 / 断开时出现
  }
  function renderSaveState() {
    renderDataState();
    renderFileTabs();
    if (S.moduleEdit) { $('#save-state').textContent = S.moduleEdit.kind === 'starter' ? '正在编辑模板' : '正在编辑模块'; return; }
    const project = activeTab()?.project;
    const saved = LocalFiles ? !!project : !!Store.data.templates[S.doc.id];
    $('#save-state').textContent = dirty() ? (saved ? '有未保存的修改' : '尚未保存') : '已保存';
    const fn = $('#file-name');
    fn.readOnly = !!project;
    fn.title = project?.path || '';
    if (document.activeElement !== fn) fn.value = S.doc.name || '';
  }

  // ---------------- 画板几何 ----------------
  const stage = $('#stage'), inner = $('#stage-inner'), paper = $('#paper'), content = $('#paper-content'), overlay = $('#overlay');
  const canvasBoards = $('#canvas-boards'), activeBoardTitle = $('#canvas-board-title');
  const passiveBoards = new Map();
  let canvasOrigin = { x: 0, y: 0 };
  let nodes = {};
  // 画板四周留白（适合窗口和排版共用，两边不一致就会多出滚动条）
  const STAGE_PAD = 70;
  // 画布可用的宽高。clientWidth 是取整后的值，Windows 缩放 125% 等情况下会比实际宽零点几像素，导致一直有滚动条；向下取整再减 1
  function stageAvail() {
    const sr = stage.getBoundingClientRect();
    return {
      w: Math.min(stage.clientWidth, Math.floor(sr.width) - (stage.offsetWidth - stage.clientWidth)) - 1,
      h: Math.min(stage.clientHeight, Math.floor(sr.height) - (stage.offsetHeight - stage.clientHeight)) - 1,
    };
  }
  function canvasBounds() {
    return M.unionBox(S.doc.boards.map((b) => ({ ...b.position, w: b.mark.w, h: b.mark.h })));
  }
  function boardPixels(board) {
    const position = board.position;
    const z = S.zoom;
    return { x: canvasOrigin.x + position.x * z, y: canvasOrigin.y + position.y * z, w: board.mark.w * z, h: board.mark.h * z };
  }
  function setBox(node, b) {
    Object.assign(node.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
  }
  function positionTitle(node, box) {
    Object.assign(node.style, { left: box.x + 'px', top: box.y + 'px', maxWidth: Math.max(70, box.w) + 'px' });
  }
  function positionActiveBoard() {
    const board = curBoard(S.doc), box = boardPixels(board);
    S.ox = box.x; S.oy = box.y;
    setBox(paper, box);
    positionTitle(activeBoardTitle, box);
  }
  function layoutStage() {
    const b = canvasBounds(), Z = S.zoom;
    const pw = b.w * Z, ph = b.h * Z;
    const { w: availW, h: availH } = stageAvail();
    const W = pw + Math.max(2 * STAGE_PAD, availW), Hh = ph + Math.max(2 * STAGE_PAD, availH);
    inner.style.width = W + 'px'; inner.style.height = Hh + 'px';
    canvasOrigin = { x: (W - pw) / 2 - b.x * Z, y: (Hh - ph) / 2 - b.y * Z };
    positionActiveBoard();
    drawGrid();
  }
  function paintBoards() {
    const active = curBoard(S.doc);
    paper.dataset.canvasBoard = active.id;
    activeBoardTitle.dataset.frameTitle = active.id;
    activeBoardTitle.textContent = TXT(active.name);
    activeBoardTitle.title = TXT('双击改名');
    activeBoardTitle.hidden = !!S.moduleEdit;
    paper.classList.toggle('active-board-paper', !S.moduleEdit);
    paper.style.zIndex = S.doc._bi + 1;
    const live = new Set();
    S.doc.boards.forEach((board, index) => {
      if (board === active) return;
      live.add(board.id);
      let frame = passiveBoards.get(board.id);
      if (!frame) {
        const page = h('div', { class: 'paper', 'data-canvas-board': board.id });
        const body = h('div', { class: 'paper-content' });
        const title = h('button', { class: 'canvas-board-title', 'data-frame-title': board.id, type: 'button', title: '双击改名' });
        page.appendChild(body);
        canvasBoards.append(page, title);
        frame = { page, body, title, key: null };
        passiveBoards.set(board.id, frame);
      }
      const box = boardPixels(board);
      setBox(frame.page, box);
      positionTitle(frame.title, box);
      frame.page.style.zIndex = index + 1;
      frame.title.textContent = TXT(board.name);
      const ctx = editorCtx(dataCtx(index));
      const key = JSON.stringify([board.mark, board.els, ctx, M.globals, M.dateFmt, document.fonts?.status]);
      if (frame.key !== key) {
        frame.key = key;
        M.renderMark(board, ctx, frame.body);
        M.fitTexts(frame.body);
      }
    });
    passiveBoards.forEach((frame, id) => {
      if (live.has(id)) return;
      frame.page.remove(); frame.title.remove(); passiveBoards.delete(id);
    });
  }
  function canvasPoint(e) {
    const r = inner.getBoundingClientRect();
    return { x: (e.clientX - r.left - canvasOrigin.x) / S.zoom, y: (e.clientY - r.top - canvasOrigin.y) / S.zoom };
  }
  function boardAt(e) {
    const viewport = stage.getBoundingClientRect();
    if (e.clientX < viewport.left || e.clientY < viewport.top || e.clientX >= viewport.left + stage.clientWidth || e.clientY >= viewport.top + stage.clientHeight) return null;
    const p = canvasPoint(e);
    return S.doc.boards.findLast((b) => p.x >= b.position.x && p.x <= b.position.x + b.mark.w && p.y >= b.position.y && p.y <= b.position.y + b.mark.h) || null;
  }
  function revealBoard(board) {
    if (S.mode !== 'design') return;
    const b = boardPixels(board);
    if (b.x >= stage.scrollLeft && b.x + b.w <= stage.scrollLeft + stage.clientWidth &&
        b.y - 24 >= stage.scrollTop && b.y + b.h <= stage.scrollTop + stage.clientHeight) return;
    stage.scrollLeft = b.x + (b.w - stage.clientWidth) / 2;
    stage.scrollTop = b.y + (b.h - stage.clientHeight) / 2;
  }
  function readCanvasCamera() {
    return { x: (stage.scrollLeft + stage.clientWidth / 2 - canvasOrigin.x) / S.zoom,
      y: (stage.scrollTop + stage.clientHeight / 2 - canvasOrigin.y) / S.zoom };
  }
  function restoreCanvasCamera(camera) {
    stage.scrollLeft = canvasOrigin.x + camera.x * S.zoom - stage.clientWidth / 2;
    stage.scrollTop = canvasOrigin.y + camera.y * S.zoom - stage.clientHeight / 2;
  }
  // ---------- 网格：只在编辑时显示，不打印；开关和间距记在这台电脑上 ----------
  const GRID_SIZES = [1, 2, 5, 10];
  const Grid = (() => { const d = { on: false, size: 5, snap: true, rulers: true, guides: true }; try { return Object.assign(d, JSON.parse(localStorage.getItem('cm.grid') || '{}')); } catch (e) { return d; } })();
  function saveGrid() { try { localStorage.setItem('cm.grid', JSON.stringify(Grid)); } catch (e) {} }
  function setGrid(patch) { Object.assign(Grid, patch); saveGrid(); drawGrid(); renderToolbar(); if (!S.sel.length) renderRight(); if ('rulers' in patch || 'guides' in patch) { drawRulers(); renderCanvas(); } }
  const gridSnapOn = () => Grid.on && Grid.snap && Grid.size > 0;
  const toGrid = (v) => Math.round(v / Grid.size) * Grid.size;
  function drawGrid() {
    let g = $('#paper-grid');
    if (!g) { g = h('div', { id: 'paper-grid', class: 'paper-grid' }); paper.insertBefore(g, content); }
    const show = Grid.on && S.mode === 'design' && Grid.size > 0;
    g.classList.toggle('hidden', !show);
    if (!show) return;
    const minor = Grid.size * S.zoom, major = minor * 5;
    // 线太密（小于 4 像素）时只画粗线
    const lines = (px, c) => `linear-gradient(to right, ${c} 1px, transparent 1px) 0 0 / ${px}px ${px}px, linear-gradient(to bottom, ${c} 1px, transparent 1px) 0 0 / ${px}px ${px}px`;
    g.style.background = (minor >= 4 ? lines(minor, 'rgba(90,162,255,.16)') + ', ' : '')
      + lines(major, 'rgba(90,162,255,.38)');
  }
  // ---------- 标尺（毫米，原点在唛头左上角）和参考线 ----------
  const rulerX = $('#ruler-x'), rulerY = $('#ruler-y'), stageWrap = $('#stage-wrap');
  const guidesOf = () => { const mk = S.doc.mark; if (!mk.guides) mk.guides = { x: [], y: [] }; return mk.guides; };
  const guidesShown = () => Grid.guides !== false && S.mode === 'design';
  function drawRulers() {
    const on = Grid.rulers !== false && S.mode === 'design';
    stageWrap.classList.toggle('no-rulers', !on);
    if (!on) return;
    const cs = getComputedStyle(document.documentElement), v = (k) => cs.getPropertyValue(k).trim();
    const dpr = window.devicePixelRatio || 1, Z = S.zoom, mk = S.doc.mark;
    const sel = selEls(), u = sel.length ? M.unionBox(sel.map(M.aabb)) : null;
    const d = S.drag && S.drag.type === 'guide' && S.drag.v != null ? S.drag : null;
    // 刻度间隔：大刻度之间至少 56 像素
    const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500];
    const major = steps.find((s) => s * Z >= 56) || 500;
    const minor = major / (major / 5 * Z >= 6 ? 5 : 2);
    [[rulerX, 'x'], [rulerY, 'y']].forEach(([cv, ax]) => {
      const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const len = ax === 'x' ? W : H, thick = ax === 'x' ? H : W;
      const o = ax === 'x' ? S.ox - stage.scrollLeft : S.oy - stage.scrollTop;
      const pos = (mm) => o + mm * Z;
      const band = (a, b, col) => { c.fillStyle = col; if (ax === 'x') c.fillRect(pos(a), 0, (b - a) * Z, thick); else c.fillRect(0, pos(a), thick, (b - a) * Z); };
      c.clearRect(0, 0, W, H);
      c.fillStyle = v('--surface'); c.fillRect(0, 0, W, H);
      band(0, ax === 'x' ? mk.w : mk.h, v('--hover')); // 唛头范围
      if (u) { c.globalAlpha = 0.28; band(ax === 'x' ? u.x : u.y, ax === 'x' ? u.x + u.w : u.y + u.h, v('--sel')); c.globalAlpha = 1; }
      c.strokeStyle = v('--muted-soft'); c.lineWidth = 1;
      c.beginPath(); if (ax === 'x') { c.moveTo(0, H - 0.5); c.lineTo(W, H - 0.5); } else { c.moveTo(W - 0.5, 0); c.lineTo(W - 0.5, H); } c.stroke();
      c.fillStyle = v('--muted'); c.font = '500 9.5px ' + v('--sans');
      const a0 = Math.floor((-o / Z) / minor) * minor, a1 = (len - o) / Z;
      c.beginPath();
      for (let mm = a0; mm <= a1; mm += minor) {
        const p = Math.round(pos(mm)) + 0.5, isMaj = Math.abs(mm / major - Math.round(mm / major)) < 1e-6, tl = isMaj ? thick * 0.55 : thick * 0.22;
        if (ax === 'x') { c.moveTo(p, thick); c.lineTo(p, thick - tl); } else { c.moveTo(thick, p); c.lineTo(thick - tl, p); }
        if (isMaj) {
          const t = String(Math.round(mm * 10) / 10);
          if (ax === 'x') c.fillText(t, p + 3, 10);
          else { c.save(); c.translate(10, p - 3); c.rotate(-Math.PI / 2); c.fillText(t, 0, 0); c.restore(); }
        }
      }
      c.stroke();
      // 参考线在标尺上的位置
      const gs = guidesShown() ? guidesOf()[ax] : [];
      c.fillStyle = '#ff4fa3';
      gs.forEach((g) => { const p = pos(g); if (ax === 'x') c.fillRect(p - 1, thick - 5, 2, 5); else c.fillRect(thick - 5, p - 1, 5, 2); });
      if (d && d.axis === ax && !d.del) { const p = pos(d.v); if (ax === 'x') c.fillRect(p - 1, 0, 2, thick); else c.fillRect(0, p - 1, thick, 2); }
    });
  }
  stage.addEventListener('scroll', () => { if (S.mode === 'design') drawRulers(); }, { passive: true });
  // 吸附参考线的候选：唛头边、中线、安全边距、其他元素的边和中线
  function guideSnap(axis, val) {
    const mk = S.doc.mark, th = (cfg().snapPx || 6) / S.zoom, L = axis === 'x' ? mk.w : mk.h;
    const c = [0, L / 2, L]; if (mk.safe > 0) c.push(mk.safe, L - mk.safe);
    S.doc.els.filter((x) => !x.hidden).map(M.aabb).forEach((b) => { if (axis === 'x') c.push(b.x, b.x + b.w / 2, b.x + b.w); else c.push(b.y, b.y + b.h / 2, b.y + b.h); });
    let best = null; c.forEach((v) => { const dd = Math.abs(v - val); if (dd <= th && (!best || dd < best.d)) best = { v, d: dd }; });
    return best ? M.r2(best.v) : M.r1(val);
  }
  function startGuideDrag(e, axis, idx) {
    e.preventDefault(); e.stopPropagation();
    if (S.editingId) endEdit();
    S.drag = { type: 'guide', axis, idx, v: idx >= 0 ? guidesOf()[axis][idx] : null, moved: false };
    try { stage.setPointerCapture(e.pointerId); } catch (er) { /* 拿不到指针也能拖 */ }
    stage.classList.add(axis === 'x' ? 'guide-dx' : 'guide-dy');
  }
  function moveGuide(e) {
    const d = S.drag, p = toMM(e), sr = stage.getBoundingClientRect();
    d.moved = true;
    // 拖回标尺上（或拖出画布）就是删除
    d.del = e.clientX < sr.left || e.clientY < sr.top || e.clientX > sr.right || e.clientY > sr.bottom;
    d.v = e.metaKey || e.ctrlKey ? M.r1(d.axis === 'x' ? p.x : p.y) : guideSnap(d.axis, d.axis === 'x' ? p.x : p.y);
    renderOverlay();
  }
  function finishGuide(d) {
    stage.classList.remove('guide-dx', 'guide-dy');
    const g = guidesOf()[d.axis];
    if (!d.moved) { renderOverlay(); return; }
    if (d.del) { if (d.idx >= 0) g.splice(d.idx, 1); toast(d.idx >= 0 ? '已删除参考线' : '没放到画布上，参考线取消了'); }
    else if (d.idx >= 0) g[d.idx] = d.v; else g.push(d.v);
    commitRender();
  }
  function editGuide(axis, idx) {
    const g = guidesOf()[axis], cur = g[idx];
    const s = prompt(`${axis === 'x' ? '竖' : '横'}参考线距唛头${axis === 'x' ? '左边' : '上边'}多少 mm？（清空 = 删除）`, cur);
    if (s == null) return;
    if (s.trim() === '') g.splice(idx, 1); else { const n = parseFloat(s); if (isFinite(n)) g[idx] = M.r2(n); }
    commitRender();
  }
  function addGuideAt(axis, v) { guidesOf()[axis].push(M.r2(v)); commitRender(); }
  rulerX.addEventListener('pointerdown', (e) => { if (e.button === 0 && S.mode === 'design') startGuideDrag(e, 'y', -1); });
  rulerY.addEventListener('pointerdown', (e) => { if (e.button === 0 && S.mode === 'design') startGuideDrag(e, 'x', -1); });
  [rulerX, rulerY].forEach((r) => r.addEventListener('contextmenu', (e) => { e.preventDefault(); rulerMenu({ x: e.clientX, y: e.clientY }); }));
  $('#ruler-corner').addEventListener('click', (e) => rulerMenu(e.currentTarget));
  function rulerMenu(at) {
    const g = guidesOf(), n = g.x.length + g.y.length;
    popMenu(at, [['隐藏标尺\t⇧R', () => setGrid({ rulers: false })], [Grid.guides !== false ? '隐藏参考线' : '显示参考线', () => setGrid({ guides: Grid.guides === false })],
      ['在唛头中线加参考线', () => { g.x.push(M.r2(S.doc.mark.w / 2)); g.y.push(M.r2(S.doc.mark.h / 2)); commitRender(); }],
      ['清除这张唛头的参考线', () => { g.x = []; g.y = []; commitRender(); }, 'danger', !n]]);
  }
  function toMM(e) {
    const r = inner.getBoundingClientRect();
    return { x: (e.clientX - r.left - S.ox) / S.zoom, y: (e.clientY - r.top - S.oy) / S.zoom };
  }
  function renderCtx(i) {
    const lay = S.doc.lay;
    return Object.assign(dataCtx(), { sn: M.serial(lay, i || 0), total: previewBoxCount(S.doc) });
  }

  // 编辑画面使用当前数据，未解析的字段显示为占位文字。
  function editorCtx(extra) {
    return Object.assign(renderCtx(0), { k: S.zoom, u: 'px', editor: true, markTok: true, showTok: !!S.showTok }, extra || {});
  }
  function renderCanvas() {
    if (S.home || S.mode !== 'design') return;
    finishTableCellEdit();
    layoutStage();
    paintBoards();
    if (S.editingId) { renderOverlay(); return; }
    nodes = M.renderMark(S.doc, editorCtx(), content);
    // 文字框尺寸是自动测量出来的：只有在没有其他未记录修改时，才把它并入撤销基线
    const before = snap();
    if (M.measureText(S.doc, nodes, S.zoom) && before === lastSnap) {
      lastSnap = snap();
      if (S.savedSnap === before) S.savedSnap = lastSnap;
    }
    M.fitTexts(content);
    markTableCell();
    renderOverlay();
    const tabCap = $('.board-list-row.on .board-size');
    if (tabCap) tabCap.textContent = M.r1(S.doc.mark.w) + ' × ' + M.r1(S.doc.mark.h);
  }

  function renderOverlay() {
    overlay.innerHTML = '';
    if (S.mode !== 'design') return;
    const Z = S.zoom, ox = S.ox, oy = S.oy, mk = S.doc.mark;
    // 安全边距
    if (mk.safe > 0) overlay.appendChild(h('div', { class: 'safe', style: `left:${ox + mk.safe * Z}px;top:${oy + mk.safe * Z}px;width:${(mk.w - 2 * mk.safe) * Z}px;height:${(mk.h - 2 * mk.safe) * Z}px` }));
    const box = (el, cls) => h('div', { class: cls, style: `left:${ox + el.x * Z}px;top:${oy + el.y * Z}px;width:${el.w * Z}px;height:${el.h * Z}px;transform:rotate(${el.rot || 0}deg)` });
    const guideLineStyle = (axis, value) => {
      const base = axis === 'x' ? `left:${ox + value * Z}px` : `top:${oy + value * Z}px`;
      if (S.doc.boards.length === 1) return base;
      return base + (axis === 'x' ? `;top:${oy}px;bottom:auto;height:${mk.h * Z}px` : `;left:${ox}px;right:auto;width:${mk.w * Z}px`);
    };
    // 参考线：铺满整个画布；拖动时显示位置
    if (guidesShown()) {
      const G = guidesOf(), dg = S.drag && S.drag.type === 'guide' ? S.drag : null;
      ['x', 'y'].forEach((ax) => G[ax].forEach((v, i) => {
        if (dg && dg.axis === ax && dg.idx === i && dg.moved) return;
        const gl = h('div', { class: 'ref-guide ' + ax, style: guideLineStyle(ax, v), 'data-tip': `参考线 ${M.r1(v)} mm · 拖动移位置，拖回标尺删除，双击输入数值` });
        gl.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          const now = Date.now();
          if (S.lastGuide && S.lastGuide.ax === ax && S.lastGuide.i === i && now - S.lastGuide.t < 450) { S.lastGuide = null; e.preventDefault(); e.stopPropagation(); editGuide(ax, i); return; }
          S.lastGuide = { ax, i, t: now };
          startGuideDrag(e, ax, i);
        });
        gl.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); popMenu({ x: e.clientX, y: e.clientY }, [['输入位置…', () => editGuide(ax, i)], ['删除这条参考线', () => { G[ax].splice(i, 1); commitRender(); }, 'danger']]); });
        overlay.appendChild(gl);
      }));
      if (dg && dg.moved && dg.v != null) {
        overlay.appendChild(h('div', { class: 'ref-guide dragging ' + dg.axis + (dg.del ? ' del' : ''), style: guideLineStyle(dg.axis, dg.v) }));
        overlay.appendChild(h('div', { class: 'size-tag', style: dg.axis === 'x' ? `left:${ox + dg.v * Z}px;top:${Math.max(8, oy - 26)}px` : `left:${Math.max(40, ox - 40)}px;top:${oy + dg.v * Z - 8}px` }, dg.del ? '松开删除' : `${M.r1(dg.v)} mm`));
      }
    }
    if (S.hoverId && !S.sel.includes(S.hoverId) && !S.drag) {
      const he = getEl(S.hoverId);
      if (he) overlay.appendChild(box(he.g && he.g !== S.enteredGroup ? M.unionBox(groupMembers(he.g)) : he, 'hover-box'));
    }
    // 进入组时，用虚线标出组的范围
    if (S.enteredGroup) { const gm = groupMembers(S.enteredGroup); if (gm.length) { const u = M.unionBox(gm); overlay.appendChild(h('div', { class: 'group-outline', style: `left:${ox + u.x * Z - 3}px;top:${oy + u.y * Z - 3}px;width:${u.w * Z + 6}px;height:${u.h * Z + 6}px` })); } }
    const els = selEls();
    const cropEl = S.cropId && getEl(S.cropId);
    if (S.cropId && !cropEl) S.cropId = null;
    if (cropEl) {
      // 裁切模式：整张图片淡淡地显示在框外，框内是裁切后的结果
      const F = cropFull(cropEl), B = cropEl;
      const fx = ox + F.x * Z, fy = oy + F.y * Z, fw = F.w * Z, fh = F.h * Z;
      const hx1 = (B.x - F.x) * Z, hy1 = (B.y - F.y) * Z, hx2 = hx1 + B.w * Z, hy2 = hy1 + B.h * Z;
      const flip = cropEl.flipX || cropEl.flipY ? `transform:scale(${cropEl.flipX ? -1 : 1},${cropEl.flipY ? -1 : 1});` : '';
      const ghost = h('div', { class: 'crop-ghost', style: `left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px;clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${hx1}px ${hy1}px,${hx1}px ${hy2}px,${hx2}px ${hy2}px,${hx2}px ${hy1}px,${hx1}px ${hy1}px)` },
        h('img', { src: cropEl.src, alt: '', draggable: 'false', style: `width:100%;height:100%;display:block;${flip}` }));
      overlay.appendChild(ghost);
      overlay.appendChild(h('div', { class: 'crop-full', style: `left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px` }));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((d) => {
        const hd = h('div', { class: 'handle crop-img-handle', title: '拖动缩放图片', style: `left:${fx + (d[0] + 1) / 2 * fw}px;top:${fy + (d[1] + 1) / 2 * fh}px;cursor:${d[0] === d[1] ? 'nwse' : 'nesw'}-resize` });
        hd.addEventListener('pointerdown', (e) => startCropDrag(e, cropEl, 'img', d));
        overlay.appendChild(hd);
      });
      const b = h('div', { class: 'crop-box', style: `left:${ox + B.x * Z}px;top:${oy + B.y * Z}px;width:${B.w * Z}px;height:${B.h * Z}px` });
      const curs = { '-1,-1': 'nwse', '1,1': 'nwse', '1,-1': 'nesw', '-1,1': 'nesw', '0,-1': 'ns', '0,1': 'ns', '-1,0': 'ew', '1,0': 'ew' };
      [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].forEach((d) => {
        const hd = h('div', { class: 'handle crop-handle', style: `left:${(d[0] + 1) * 50}%;top:${(d[1] + 1) * 50}%;cursor:${curs[d.join(',')]}-resize` });
        hd.addEventListener('pointerdown', (e) => startCropDrag(e, cropEl, 'box', d));
        b.appendChild(hd);
      });
      overlay.appendChild(b);
      if (S.drag && S.drag.type === 'crop') overlay.appendChild(h('div', { class: 'size-tag', style: `left:${ox + (B.x + B.w / 2) * Z}px;top:${oy + (B.y + B.h) * Z + 10}px` }, `${M.r1(B.w)} × ${M.r1(B.h)} mm`));
    } else if (els.length === 1 && !S.editingId) {
      const el = els[0];
      const b = box(el, 'sel-box' + (el.type === 'table' ? ' table-selection' : ''));
      if (!el.locked) {
        let dirs;
        if (el.type === 'text') dirs = el.vertical ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]];
        else if (el.type === 'line' || el.type === 'arrow') dirs = [[-1, 0], [1, 0]];
        else dirs = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
        const curs = { '-1,-1': 'nwse', '1,1': 'nwse', '1,-1': 'nesw', '-1,1': 'nesw', '0,-1': 'ns', '0,1': 'ns', '-1,0': 'ew', '1,0': 'ew' };
        dirs.forEach((d) => {
          const hd = h('div', { class: 'handle', style: `left:${(d[0] + 1) * 50}%;top:${(d[1] + 1) * 50}%;cursor:${curs[d.join(',')]}-resize` });
          hd.addEventListener('pointerdown', (e) => startResize(e, el, d));
          b.appendChild(hd);
        });
        // 旋转：四角外侧的热区
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((d) => {
          const rh = h('div', { class: 'rot-handle', title: '拖动旋转（按住 Shift 每次 15°）', style: `left:calc(${(d[0] + 1) * 50}% + ${d[0] * 12}px);top:calc(${(d[1] + 1) * 50}% + ${d[1] * 12}px)` });
          rh.addEventListener('pointerdown', (e) => startRotate(e, el));
          b.insertBefore(rh, b.firstChild);
        });
      }
      if (el.type === 'table' && !el.locked && !S.drag && !S.tableEdit && (!S.tool || S.tool === 'select')) {
        renderTableControls(b, el);
      }
      overlay.appendChild(b);
      if (S.drag && (S.drag.type === 'resize' || S.drag.type === 'move' || S.drag.type === 'scale')) {
        overlay.appendChild(h('div', { class: 'size-tag', style: `left:${ox + (el.x + el.w / 2) * Z}px;top:${oy + (el.y + el.h) * Z + 10}px` }, S.drag.type === 'move' ? `X ${M.r1(el.x)}  Y ${M.r1(el.y)}` : S.drag.type === 'scale' ? `缩放 ${Math.round(S.drag.f * 100)}%` + (el.fs ? ` · ${el.fs} pt` : '') : `${M.r1(el.w)} × ${M.r1(el.h)} mm`));
      }
      if (S.drag?.type === 'table-size') renderTableSizeGuide(b, el, S.drag);
      if (S.scaleMode) b.classList.add('scale-mode');
      if (!S.drag && !el.rot && el.type !== 'table') overlay.appendChild(h('div', { class: 'dim-tag', style: `left:${ox + (el.x + el.w / 2) * Z}px;top:${oy + (el.y + el.h) * Z + 8}px` }, el.type === 'line' || el.type === 'arrow' ? `${M.r1(el.w)} mm` : `${M.r1(el.w)} × ${M.r1(el.h)}`));
    } else if (els.length > 1) {
      const isG = !!selGroup();
      if (!isG) els.forEach((el) => overlay.appendChild(box(el, 'sel-box')));
      const u = M.unionBox(els);
      // 多选时四角可以拖动，整组等比缩放（字号、线宽一起变）
      const gb = h('div', { class: 'group-box' + (isG ? ' is-group' : ''), style: `left:${ox + u.x * Z - 4}px;top:${oy + u.y * Z - 4}px;width:${u.w * Z + 8}px;height:${u.h * Z + 8}px` });
      if (!els.some((x) => x.locked)) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((d) => {
        const hd = h('div', { class: 'handle', title: '拖动整组等比缩放', style: `left:${(d[0] + 1) * 50}%;top:${(d[1] + 1) * 50}%;cursor:${d[0] === d[1] ? 'nwse' : 'nesw'}-resize` });
        hd.addEventListener('pointerdown', (e) => startScale(e, selEls(), d));
        gb.appendChild(hd);
      });
      overlay.appendChild(gb);
      if (!S.drag) overlay.appendChild(h('div', { class: 'dim-tag', style: `left:${ox + (u.x + u.w / 2) * Z}px;top:${oy + (u.y + u.h) * Z + 10}px` }, `${M.r1(u.w)} × ${M.r1(u.h)}`));
      if (S.drag && S.drag.type === 'scale') overlay.appendChild(h('div', { class: 'size-tag', style: `left:${ox + (u.x + u.w / 2) * Z}px;top:${oy + (u.y + u.h) * Z + 12}px` }, `整组缩放 ${Math.round(S.drag.f * 100)}%`));
    }
    if (S.alt && !S.drag && !S.editingId && !S.cropId && els.length) drawMeasure(els);
    S.guides.forEach((g) => {
      if (g.axis === 'x') overlay.appendChild(h('div', { class: 'guide', style: `left:${ox + g.v * Z}px;top:${oy + g.a * Z}px;width:1px;height:${(g.b - g.a) * Z}px` }));
      else overlay.appendChild(h('div', { class: 'guide', style: `top:${oy + g.v * Z}px;left:${ox + g.a * Z}px;height:1px;width:${(g.b - g.a) * Z}px` }));
    });
    if (S.drag && S.drag.type === 'marquee' && S.drag.rect) {
      const r = S.drag.rect;
      overlay.appendChild(h('div', { class: 'marquee', style: `left:${ox + r.x * Z}px;top:${oy + r.y * Z}px;width:${r.w * Z}px;height:${r.h * Z}px` }));
    }
    // 正在用工具拖出新元素：预览框（直线 / 箭头是一条线）和尺寸
    if (S.drag && S.drag.type === 'create' && S.drag.rect) {
      const d = S.drag, r = d.rect;
      if (d.tool === 'line' || d.tool === 'arrow') {
        const len = Math.hypot(d.ex - d.sx, d.ey - d.sy), ang = Math.atan2(d.ey - d.sy, d.ex - d.sx) * 180 / Math.PI;
        overlay.appendChild(h('div', { class: 'create-line', style: `left:${ox + d.sx * Z}px;top:${oy + d.sy * Z}px;width:${len * Z}px;transform:rotate(${ang}deg)` }));
        overlay.appendChild(h('div', { class: 'size-tag', style: `left:${ox + d.ex * Z}px;top:${oy + d.ey * Z + 14}px` }, `${M.r1(len)} mm · ${Math.round(((ang % 360) + 360) % 360)}°`));
      } else {
        overlay.appendChild(h('div', { class: 'create-box', style: `left:${ox + r.x * Z}px;top:${oy + r.y * Z}px;width:${r.w * Z}px;height:${r.h * Z}px` }));
        overlay.appendChild(h('div', { class: 'size-tag', style: `left:${ox + (r.x + r.w / 2) * Z}px;top:${oy + (r.y + r.h) * Z + 10}px` }, `${M.r1(r.w)} × ${M.r1(r.h)} mm`));
      }
    }
    refreshBinds();
    renderStatus();
    drawRulers();
  }

  // 按住 ⌥：量选中的元素到鼠标指着的元素（或唛头边缘）的距离，和 Figma 一样
  function drawMeasure(els) {
    const Z = S.zoom, ox = S.ox, oy = S.oy, mk = S.doc.mark;
    const A = M.unionBox(els);
    const he = S.hoverId && !S.sel.includes(S.hoverId) && getEl(S.hoverId);
    const B = he ? (he.g && he.g !== S.enteredGroup ? M.unionBox(groupMembers(he.g)) : M.aabb(he)) : { x: 0, y: 0, w: mk.w, h: mk.h };
    const lines = [];
    const ax2 = A.x + A.w, ay2 = A.y + A.h, bx2 = B.x + B.w, by2 = B.y + B.h;
    const midY = (Math.max(A.y, B.y) + Math.min(ay2, by2)) / 2, midX = (Math.max(A.x, B.x) + Math.min(ax2, bx2)) / 2;
    const yOver = A.y < by2 && ay2 > B.y, xOver = A.x < bx2 && ax2 > B.x;
    const cy = yOver ? midY : A.y + A.h / 2, cx = xOver ? midX : A.x + A.w / 2;
    if (ax2 <= B.x) lines.push(['h', ax2, B.x, cy]);
    else if (bx2 <= A.x) lines.push(['h', bx2, A.x, cy]);
    else { if (A.x - B.x > 0.01) lines.push(['h', B.x, A.x, cy]); if (bx2 - ax2 > 0.01) lines.push(['h', ax2, bx2, cy]); }
    if (ay2 <= B.y) lines.push(['v', ay2, B.y, cx]);
    else if (by2 <= A.y) lines.push(['v', by2, A.y, cx]);
    else { if (A.y - B.y > 0.01) lines.push(['v', B.y, A.y, cx]); if (by2 - ay2 > 0.01) lines.push(['v', ay2, by2, cx]); }
    if (he) overlay.appendChild(h('div', { class: 'measure-box', style: `left:${ox + B.x * Z}px;top:${oy + B.y * Z}px;width:${B.w * Z}px;height:${B.h * Z}px` }));
    lines.forEach(([dir, a, b, at]) => {
      const len = Math.abs(b - a); if (len < 0.01) return;
      const lo = Math.min(a, b);
      if (dir === 'h') {
        overlay.appendChild(h('div', { class: 'measure-line', style: `left:${ox + lo * Z}px;top:${oy + at * Z}px;width:${len * Z}px;height:1px` }));
        overlay.appendChild(h('div', { class: 'measure-tag', style: `left:${ox + (lo + len / 2) * Z}px;top:${oy + at * Z + 6}px` }, M.r1(len)));
      } else {
        overlay.appendChild(h('div', { class: 'measure-line', style: `left:${ox + at * Z}px;top:${oy + lo * Z}px;width:1px;height:${len * Z}px` }));
        overlay.appendChild(h('div', { class: 'measure-tag', style: `left:${ox + at * Z + 6}px;top:${oy + (lo + len / 2) * Z - 9}px;transform:none` }, M.r1(len)));
      }
    });
  }
  window.addEventListener('keydown', (e) => { if (e.key === 'Alt' && !S.alt && S.mode === 'design') { S.alt = true; renderOverlay(); } });
  window.addEventListener('keyup', (e) => { if (e.key === 'Alt' && S.alt) { S.alt = false; renderOverlay(); } });
  window.addEventListener('blur', () => { if (S.alt) { S.alt = false; renderOverlay(); } });

  // ---------------- 画板交互 ----------------
  function hitEl(target) {
    const n = target.closest && target.closest('.mk-el');
    if (!n || !content.contains(n)) return null;
    const el = getEl(n.dataset.id);
    return el && !el.locked && !el.hidden ? el : null;
  }
  // 点在元素下层时（比如文字压在方框上），优先选上层；被锁定元素忽略
  function pickAt(e) {
    const stack = document.elementsFromPoint(e.clientX, e.clientY);
    for (const t of stack) { const el = hitEl(t); if (el) return el; }
    return null;
  }
  function activateBoardAt(e) {
    const board = boardAt(e);
    if (board) switchBoard(S.doc.boards.indexOf(board), false);
    return board;
  }
  function selectBoardTitle(e, id) {
    const index = S.doc.boards.findIndex((b) => b.id === id);
    if (index < 0) return;
    switchBoard(index, false);
    S.sel = []; S.cropId = null; S.enteredGroup = null; S.hoverId = null;
    renderOverlay(); renderRight(); renderLeftIfLayers();
    const now = Date.now(), previous = S.frameDown;
    S.frameDown = { id, time: now, x: e.clientX, y: e.clientY };
    if (previous?.id === id && now - previous.time < 450 && Math.hypot(e.clientX - previous.x, e.clientY - previous.y) < 6) {
      S.frameDown = null; renameBoard(index);
    }
  }
  function centerCanvasPoint(anchor, screenX, screenY) {
    const r = inner.getBoundingClientRect();
    stage.scrollLeft += r.left + canvasOrigin.x + anchor.x * S.zoom - screenX;
    stage.scrollTop += r.top + canvasOrigin.y + anchor.y * S.zoom - screenY;
  }
  function markBoardDrop(board) {
    passiveBoards.forEach((frame, id) => frame.page.classList.toggle('drop-board', id === board?.id));
  }
  function transferLayers(from, to, layers, offset) {
    if (!layers.length || from === to) return;
    if (S.editingId) endEdit();
    const moving = new Set(layers);
    const partial = new Set(from.els.filter((el) => el.g && !moving.has(el)).map((el) => el.g));
    from.els = from.els.filter((el) => !moving.has(el));
    layers.forEach((el) => {
      if (partial.has(el.g)) delete el.g;
      el.x = M.r2(el.x + offset.x); el.y = M.r2(el.y + offset.y);
    });
    to.els.push(...layers);
    cleanGroups(from.els);
    cleanGroups(to.els);
    S.doc._bi = S.doc.boards.indexOf(to);
    S.sel = layers.map((el) => el.id);
    S.enteredGroup = null; S.cropId = null; S.hoverId = null;
    S.collapsedBoards.delete(to.id);
    checkpoint(); renderAll(); revealBoard(to); savePrefs();
  }

  stage.addEventListener('pointerdown', (e) => {
    if (S.mode !== 'design' || e.button !== 0) return;
    if (e.target.closest('.handle, .rot-handle')) return;
    if (e.target.closest('.table-inline-input')) return;
    if (S.tableEdit) finishTableCellEdit({ redraw: true });
    const titleId = e.target.closest('[data-frame-title]')?.dataset.frameTitle;
    if (S.editingId) { if (e.target.closest('.editing')) return; endEdit(); }
    stage.focus({ preventScroll: true });
    // 抓手（或按住空格）：拖动画布
    if (S.tool === 'hand' || S.spaceDown) { S.drag = { type: 'pan', cx: e.clientX, cy: e.clientY, sl: stage.scrollLeft, st: stage.scrollTop }; stage.classList.add('panning'); capture(e); e.preventDefault(); return; }
    if (titleId) {
      if (S.tool === 'select') { e.preventDefault(); selectBoardTitle(e, titleId); }
      return;
    }
    const board = activateBoardAt(e);
    // 其他工具：在画板上点一下放默认大小，拖动就按拖出来的大小
    if (S.tool && S.tool !== 'select') { if (!board) return; if (S.cropId) exitCrop(); const p0 = toMM(e); S.drag = { type: 'create', tool: S.tool, sx: p0.x, sy: p0.y, ex: p0.x, ey: p0.y, rect: null }; capture(e); e.preventDefault(); return; }
    if (S.cropId) {
      // 裁切模式：点在图片范围里就是移动图片，点到外面就结束裁切
      const ce = getEl(S.cropId), pp = toMM(e);
      if (ce) { const F = cropFull(ce); if (pp.x >= F.x && pp.x <= F.x + F.w && pp.y >= F.y && pp.y <= F.y + F.h) { startCropDrag(e, ce, 'pan'); renderOverlay(); return; } }
      exitCrop();
    }
    const el = pickAt(e);
    const p = toMM(e);
    // 自己识别双击（画板会重绘，浏览器的 dblclick 不可靠）
    const now = Date.now(), last = S.lastDown;
    S.lastDown = { t: now, id: el ? el.id : null, x: e.clientX, y: e.clientY };
    if (el && last && last.id === el.id && now - last.t < 450 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 6 && !e.shiftKey) {
      S.lastDown = null;
      e.preventDefault();
      // 双击组：进入组，选中点到的那个元素
      if (el.g && S.enteredGroup !== el.g) { S.enteredGroup = el.g; S.sel = [el.id]; renderOverlay(); renderRight(); renderLeftIfLayers(); return; }
      if (el.type === 'text') { startEdit(el); return; }
      if (el.type === 'table') { pickTableCell(el, e); return; }
      if (el.type === 'image') { if (el.src) enterCrop(el); else pickImage(el); return; }
    }
    if (el) {
      // ⌘ 单击：直接选组里的单个元素；点到组外的元素就退出组
      const deep = (e.metaKey || e.ctrlKey) && el.g;
      if (deep) S.enteredGroup = el.g;
      else if (S.enteredGroup && el.g !== S.enteredGroup) S.enteredGroup = null;
      const tgt = selTarget(el);
      const cell = el.type === 'table' && S.sel.length === 1 && S.sel[0] === el.id &&
        !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey ? tableCellAtPointer(el, e) : null;
      if (e.shiftKey) {
        S.sel = tgt.every((id) => S.sel.includes(id)) ? S.sel.filter((x) => !tgt.includes(x)) : S.sel.concat(tgt.filter((id) => !S.sel.includes(id)));
        renderOverlay(); renderRight(); renderLeftIfLayers();
        return;
      }
      if (!S.sel.includes(el.id) || deep) { S.sel = tgt; renderRight(); renderLeftIfLayers(); }
      if (e.altKey) duplicateSel(0);
      const orig = {};
      selEls().forEach((x) => (orig[x.id] = { x: x.x, y: x.y }));
      S.drag = { type: 'move', sx: p.x, sy: p.y, orig, moved: false, cell: cell && { id: el.id, r: cell.r, c: cell.c } };
    } else {
      if (!e.shiftKey) S.enteredGroup = null;
      S.drag = { type: 'marquee', sx: p.x, sy: p.y, base: e.shiftKey ? S.sel.slice() : [] };
      if (!e.shiftKey && S.sel.length) { S.sel = []; renderRight(); renderLeftIfLayers(); }
    }
    capture(e);
    renderOverlay();
  });
  stage.addEventListener('click', (e) => {
    const id = e.target.closest('[data-frame-title]')?.dataset.frameTitle;
    if (id && !e.detail) switchBoard(S.doc.boards.findIndex((board) => board.id === id));
  });

  function snapMove(dx, dy, noSnap) {
    const mk = S.doc.mark;
    const moving = selEls().map((x) => Object.assign({}, x, { x: S.drag.orig[x.id].x + dx, y: S.drag.orig[x.id].y + dy }));
    const b = M.unionBox(moving);
    S.guides = [];
    if (noSnap) return { dx, dy };
    const th = (cfg().snapPx || 6) / S.zoom;
    const others = S.doc.els.filter((x) => !S.sel.includes(x.id) && !x.hidden).map(M.aabb);
    const cx = [0, mk.w / 2, mk.w], cy = [0, mk.h / 2, mk.h];
    if (mk.safe > 0) { cx.push(mk.safe, mk.w - mk.safe); cy.push(mk.safe, mk.h - mk.safe); }
    others.forEach((o) => { cx.push(o.x, o.x + o.w / 2, o.x + o.w); cy.push(o.y, o.y + o.h / 2, o.y + o.h); });
    if (guidesShown()) { const G = guidesOf(); cx.push(...G.x); cy.push(...G.y); }
    const best = (vals, cands) => {
      let r = null;
      vals.forEach((v) => cands.forEach((c) => { const d = c - v; if (Math.abs(d) <= th && (!r || Math.abs(d) < Math.abs(r.d))) r = { d, c }; }));
      return r;
    };
    const bx = best([b.x, b.x + b.w / 2, b.x + b.w], cx), by = best([b.y, b.y + b.h / 2, b.y + b.h], cy);
    if (bx) { dx += bx.d; S.guides.push({ axis: 'x', v: bx.c, a: Math.min(0, b.y + (by ? by.d : 0)), b: Math.max(mk.h, b.y + b.h + (by ? by.d : 0)) }); }
    if (by) { dy += by.d; S.guides.push({ axis: 'y', v: by.c, a: Math.min(0, b.x + (bx ? bx.d : 0)), b: Math.max(mk.w, b.x + b.w + (bx ? bx.d : 0)) }); }
    // 网格吸附：没对齐到别的元素时，左上角对齐到网格
    if (gridSnapOn()) {
      if (!bx) dx += toGrid(b.x) - b.x;
      if (!by) dy += toGrid(b.y) - b.y;
    }
    return { dx, dy };
  }

  window.addEventListener('pointermove', (e) => {
    const d = S.drag;
    if (!d) {
      if (S.mode === 'design' && !S.editingId && !S.tableEdit && stage.contains(e.target) && !e.target.closest?.('.table-handle')) {
        const el = pickAt(e); const id = el ? el.id : null;
        if (id !== S.hoverId && !gesture) { S.hoverId = id; renderOverlay(); }
      }
      return;
    }
    const p = toMM(e);
    if (d.type === 'move') {
      let dx = p.x - d.sx, dy = p.y - d.sy;
      if (!d.moved && Math.hypot(dx, dy) * S.zoom < 3) return;
      d.moved = true;
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const other = boardAt(e);
      d.drop = other !== curBoard(S.doc) ? other : null;
      markBoardDrop(d.drop);
      paper.classList.toggle('moving-layers', !!d.drop || !other);
      // 设置里关掉吸附时，反过来按住 ⌘ 才吸附
      const r = snapMove(dx, dy, other !== curBoard(S.doc) || (cfg().snap ? (e.metaKey || e.ctrlKey) : !(e.metaKey || e.ctrlKey)));
      selEls().forEach((x) => { x.x = M.r2(d.orig[x.id].x + r.dx); x.y = M.r2(d.orig[x.id].y + r.dy); if (nodes[x.id]) { nodes[x.id].style.left = x.x * S.zoom + 'px'; nodes[x.id].style.top = x.y * S.zoom + 'px'; } });
      renderOverlay();
    } else if (d.type === 'marquee') {
      const r = { x: Math.min(d.sx, p.x), y: Math.min(d.sy, p.y), w: Math.abs(p.x - d.sx), h: Math.abs(p.y - d.sy) };
      d.rect = r;
      const hit = S.doc.els.filter((x) => !x.locked && !x.hidden).filter((x) => { const b = M.aabb(x); return b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y; }).map((x) => x.id);
      S.sel = expandSel(Array.from(new Set(d.base.concat(hit))));
      renderOverlay();
    } else if (d.type === 'guide') {
      moveGuide(e);
    } else if (d.type === 'pan') {
      stage.scrollLeft = d.sl - (e.clientX - d.cx); stage.scrollTop = d.st - (e.clientY - d.cy);
    } else if (d.type === 'create') {
      let w = p.x - d.sx, hh = p.y - d.sy;
      if (d.tool === 'line' || d.tool === 'arrow') {
        // Shift：角度按 45° 吸附
        if (e.shiftKey) { const a = Math.round(Math.atan2(hh, w) / (Math.PI / 4)) * (Math.PI / 4), l = Math.hypot(w, hh); w = Math.cos(a) * l; hh = Math.sin(a) * l; }
        d.ex = d.sx + w; d.ey = d.sy + hh;
      } else if (e.shiftKey || d.tool === 'qr' || d.tool === 'dm') { const m = Math.max(Math.abs(w), Math.abs(hh)); w = (w < 0 ? -1 : 1) * m; hh = (hh < 0 ? -1 : 1) * m; }
      d.rect = { x: Math.min(d.sx, d.sx + w), y: Math.min(d.sy, d.sy + hh), w: Math.abs(w), h: Math.abs(hh) };
      renderOverlay();
    } else if (d.type === 'table-size') moveTableTrack(d, p);
    else if (d.type === 'resize') doResize(e, p);
    else if (d.type === 'scale') doScale(e, p);
    else if (d.type === 'rotate') doRotate(e, p);
    else if (d.type === 'crop') doCropDrag(e, p);
  });
  window.addEventListener('pointerup', (e) => {
    const d = S.drag;
    if (!d) return;
    S.drag = null; S.guides = [];
    if (d.type === 'pan') { stage.classList.remove('panning'); return; }
    if (d.type === 'guide') { finishGuide(d); return; }
    if (d.type === 'create') { finishCreate(d); return; }
    if (d.type === 'marquee' || (d.type === 'move' && !d.moved)) {
      if (d.cell) S.tcell = d.cell;
      renderRight(); renderLeftIfLayers(); renderOverlay(); return;
    }
    if (d.type === 'move') {
      paper.classList.remove('moving-layers');
      markBoardDrop(null);
      const from = curBoard(S.doc), to = boardAt(e);
      if (to && to !== from) {
        transferLayers(from, to, from.els.filter((el) => Object.hasOwn(d.orig, el.id)), { x: from.position.x - to.position.x, y: from.position.y - to.position.y });
        return;
      }
      if (!to && S.doc.boards.length > 1) {
        const els = selEls(), b = M.unionBox(els), mk = from.mark;
        if (b && (b.x + b.w <= 0 || b.y + b.h <= 0 || b.x >= mk.w || b.y >= mk.h)) els.forEach((el) => Object.assign(el, d.orig[el.id]));
      }
    }
    renderCanvas(); renderRight(); renderLeftIfLayers(); checkpoint();
  });
  function cancelCanvasPointerDrag() {
    const d = S.drag;
    if (d?.type === 'table-size') {
      const el = getEl(d.id);
      if (el) Object.assign(el, d.original);
      S.drag = null;
      renderCanvas(); renderRight();
      return true;
    }
    if (d?.type !== 'move') return false;
    selEls().forEach((el) => Object.assign(el, d.orig[el.id]));
    S.drag = null; S.guides = [];
    paper.classList.remove('moving-layers');
    markBoardDrop(null);
    renderCanvas();
    return true;
  }
  window.addEventListener('pointercancel', cancelCanvasPointerDrag);

  // 等比缩放：字号、线宽、圆角跟着一起缩放（Figma 的 K）
  const capture = (e) => { try { stage.setPointerCapture(e.pointerId); } catch (er) { /* 个别情况下拿不到指针，不影响拖动 */ } };
  function startScale(e, els, dir) {
    e.stopPropagation(); e.preventDefault();
    const p = toMM(e);
    S.drag = { type: 'scale', dir, sx: p.x, sy: p.y, f: 1, u: M.unionBox(els), origs: els.map((el) => ({ id: el.id, x: el.x, y: el.y, w: el.w, h: el.h, fs: el.fs, sw: el.sw, r: el.r, segs: el.segs ? M.clone(el.segs) : null, dGap: el.dGap })) };
    capture(e);
  }
  function doScale(e, p) {
    const d = S.drag, u = d.u, [dx, dy] = d.dir;
    const gx = p.x - d.sx, gy = p.y - d.sy;
    const sym = e.altKey ? 2 : 1;
    const fw = dx ? (u.w + dx * gx * sym) / u.w : null, fh = dy ? (u.h + dy * gy * sym) / u.h : null;
    let f = fw != null && fh != null ? Math.max(fw, fh) : fw != null ? fw : fh;
    f = Math.max(0.05, Math.round(f * 1000) / 1000);
    d.f = f;
    const ax = sym === 2 || !dx ? u.x + u.w / 2 : dx < 0 ? u.x + u.w : u.x;
    const ay = sym === 2 || !dy ? u.y + u.h / 2 : dy < 0 ? u.y + u.h : u.y;
    d.origs.forEach((o) => {
      const el = getEl(o.id); if (!el) return;
      const ncx = ax + (o.x + o.w / 2 - ax) * f, ncy = ay + (o.y + o.h / 2 - ay) * f;
      el.w = M.r2(o.w * f); el.h = M.r2(o.h * f);
      el.x = M.r2(ncx - el.w / 2); el.y = M.r2(ncy - el.h / 2);
      if (o.fs) el.fs = Math.max(2, M.r1(o.fs * f));
      if (o.sw) el.sw = Math.max(0.05, M.r2(o.sw * f));
      if (o.r) el.r = M.r2(o.r * f);
      if (o.segs) el.segs = o.segs.map((sg) => ({ t: sg.t, st: sg.st.fs ? Object.assign({}, sg.st, { fs: Math.max(2, M.r1(sg.st.fs * f)) }) : sg.st }));
    });
    renderCanvas();
  }
  function startResize(e, el, dir) {
    if (S.scaleMode) return startScale(e, [el], dir);
    e.stopPropagation(); e.preventDefault();
    const p = toMM(e);
    S.drag = { type: 'resize', id: el.id, dir, sx: p.x, sy: p.y, o: { x: el.x, y: el.y, w: el.w, h: el.h, rot: el.rot || 0, fs: el.fs, autoW: el.autoW, segs: el.segs ? M.clone(el.segs) : null } };
    capture(e);
  }
  function doResize(e, p) {
    const d = S.drag, el = getEl(d.id), o = d.o;
    if (!el) return;
    const a = (o.rot * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
    const gx = p.x - d.sx, gy = p.y - d.sy;
    const lx = gx * cos + gy * sin, ly = -gx * sin + gy * cos;
    let w = o.w, hh = o.h;
    const [dx, dy] = d.dir;
    // 按住 ⌥ / Alt：以中心为基准，两边对称变化
    const sym = e.altKey ? 2 : 1;
    if (el.type === 'text' && dx && dy) {
      // 拖角：按比例缩放字号
      const f = Math.max(0.1, (o.w + dx * lx * sym) / o.w);
      el.fs = Math.max(4, Math.round(o.fs * f * 2) / 2);
      if (o.segs) el.segs = o.segs.map((sg) => ({ t: sg.t, st: sg.st.fs ? Object.assign({}, sg.st, { fs: Math.max(2, M.r1(sg.st.fs * el.fs / o.fs)) }) : sg.st }));
      w = o.w * (el.fs / o.fs); hh = o.h * (el.fs / o.fs);
      if (!o.autoW) el.w = M.r2(w);
    } else {
      if (dx) w = Math.max(1, o.w + dx * lx * sym);
      if (dy) hh = Math.max(el.type === 'line' ? 0.3 : 1, o.h + dy * ly * sym);
      // 拖角保持比例：图片默认就保持（按住 Shift 自由拉伸），其他元素按住 Shift 才保持
      const lockRatio = dx && dy && (el.type === 'image' && el.src ? !e.shiftKey : e.shiftKey);
      if (lockRatio) { const f = Math.max(w / o.w, hh / o.h); w = o.w * f; hh = o.h * f; }
      // 网格吸附：没旋转、不按 ⌥ / ⌘ 时，拖动的那条边对齐到网格
      if (gridSnapOn() && !o.rot && sym === 1 && !(e.metaKey || e.ctrlKey) && !lockRatio) {
        if (dx > 0) w = Math.max(Grid.size, toGrid(o.x + w) - o.x);
        if (dx < 0) w = Math.max(Grid.size, o.x + o.w - toGrid(o.x + o.w - w));
        if (dy > 0) hh = Math.max(el.type === 'line' ? 0.3 : 1, toGrid(o.y + hh) - o.y);
        if (dy < 0) hh = Math.max(el.type === 'line' ? 0.3 : 1, o.y + o.h - toGrid(o.y + o.h - hh));
      }
      // 参考线吸附：拖动的那条边靠近参考线时贴上去
      if (guidesShown() && !o.rot && sym === 1 && !(e.metaKey || e.ctrlKey) && !lockRatio) {
        const G = guidesOf(), th = (cfg().snapPx || 6) / S.zoom, near = (val, arr) => arr.find((g) => Math.abs(g - val) <= th);
        let gx, gy;
        if (dx > 0 && (gx = near(o.x + w, G.x)) != null) w = Math.max(1, gx - o.x);
        if (dx < 0 && (gx = near(o.x + o.w - w, G.x)) != null) w = Math.max(1, o.x + o.w - gx);
        if (dy > 0 && el.type !== 'text' && (gy = near(o.y + hh, G.y)) != null) hh = Math.max(0.3, gy - o.y);
        if (dy < 0 && el.type !== 'text' && (gy = near(o.y + o.h - hh, G.y)) != null) hh = Math.max(0.3, o.y + o.h - gy);
      }
      if (el.type === 'text') { el.autoW = false; }
      el.w = M.r1(w); if (el.type !== 'text') el.h = M.r1(hh);
      w = el.w; hh = el.type === 'text' ? o.h : el.h;
    }
    // 保持对边不动；按住 ⌥ 时保持中心不动
    const ddx = sym === 2 ? 0 : (dx * (w - o.w)) / 2, ddy = sym === 2 ? 0 : (dy * (hh - o.h)) / 2;
    const cx = o.x + o.w / 2 + ddx * cos - ddy * sin, cy = o.y + o.h / 2 + ddx * sin + ddy * cos;
    el.x = M.r2(cx - w / 2); el.y = M.r2(cy - hh / 2);
    renderCanvas();
  }
  function startRotate(e, el) {
    e.stopPropagation(); e.preventDefault();
    S.drag = { type: 'rotate', id: el.id, cx: el.x + el.w / 2, cy: el.y + el.h / 2 };
    const p = toMM(e);
    S.drag.a0 = Math.atan2(p.y - S.drag.cy, p.x - S.drag.cx) * 180 / Math.PI - (el.rot || 0);
    capture(e);
  }
  function doRotate(e, p) {
    const d = S.drag, el = getEl(d.id);
    let a = Math.atan2(p.y - d.cy, p.x - d.cx) * 180 / Math.PI - d.a0;
    a = ((a % 360) + 360) % 360;
    if (e.shiftKey) a = Math.round(a / 15) * 15;
    else for (const s of [0, 90, 180, 270, 360]) if (Math.abs(a - s) < 3) a = s;
    el.rot = Math.round(a % 360);
    renderCanvas();
  }

  // 画板上编辑文字时，打 { 弹出字段列表（带当前箱规的值），↑↓ 选，Enter / Tab 插入
  let AC = null;
  function closeAC() { if (AC) { AC.box.remove(); AC = null; } }
  function tokAC(t, el) {
    const o = caretOffsets(t);
    if (!o || o.s !== o.e) { closeAC(); return; }
    const before = el.text.slice(0, o.s), m = before.match(/\{([^{}\n]{0,16})$/);
    if (!m) { closeAC(); return; }
    const ctx = editorCtx();
    let toks;
    if (m[1].includes('|')) {
      // {毛重| 之后：列出换算
      const [b, fq] = m[1].split('|'), q2 = (fq || '').trim().toLowerCase();
      toks = M.TOK_FILTERS.map((f) => ({ tk: `{${b.trim()}|${f.f}}`, v: M.resolve(`{${b.trim()}|${f.f}}`, ctx), note: f.t })).filter((x) => !q2 || x.tk.toLowerCase().includes(q2));
    } else {
      const q = m[1].trim().toLowerCase();
      const extra = ['{毛重|lbs}', '{净重|lbs}', '{尺寸|inch}', '{日期+30}', '{日期+1年}'].concat(docVars().map((k) => `{${k}}`));
      toks = M.tokensFor(curSpec()).concat(extra.filter((x) => !M.tokensFor(curSpec()).includes(x))).map((tk) => ({ tk, v: M.resolve(tk, ctx) }))
        .filter((x) => !q || x.tk.toLowerCase().includes(q) || String(x.v).toLowerCase().includes(q));
    }
    if (!toks.length) { closeAC(); return; }
    const start = o.s - m[0].length;
    if (!AC || AC.t !== t) { closeAC(); AC = { t, box: h('div', { class: 'tok-ac', role: 'listbox' }), cur: 0 }; document.body.appendChild(AC.box); }
    AC.cur = Math.min(AC.cur, toks.length - 1);
    const pick = (x) => {
      closeAC();
      // 已经打了右括号就一起替换掉
      const endO = el.text[o.s] === '}' ? o.s + 1 : o.s;
      M.replaceText(el, start, endO, x.tk);
      mountEditable(el, { focus: true, caret: start + x.tk.length });
      M.measureText(S.doc, nodes, S.zoom); renderOverlay(); renderLeftIfLayersSoon(); renderRight();
    };
    const draw = () => {
      AC.box.innerHTML = '';
      add(AC.box, h('div', { class: 'tok-ac-h' }, '插入字段 · ↑↓ 选择 · Enter 插入'),
        ...toks.map((x, i) => h('button', { type: 'button', class: 'tok-ac-it' + (i === AC.cur ? ' on' : ''), onPointerdown: (e) => { e.preventDefault(); pick(x); } },
          h('span', { class: 'tk' }, x.tk), h('span', { class: 'tv' }, x.v === x.tk ? (docVars().includes(M.tokBase(x.tk)) ? '（打印时填写）' : '（当前箱规里没填）') : String(x.v).slice(0, 40) + (x.note ? '  · ' + x.note : '')))),
        h('div', { class: 'tok-ac-h' }, '字段后面加 | 可以换算：|lbs |inch |2 |大写；没有的字段名打印时再填'));
    };
    AC.keys = (ev) => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { AC.cur = (AC.cur + (ev.key === 'ArrowDown' ? 1 : -1) + toks.length) % toks.length; draw(); return true; }
      if ((ev.key === 'Enter' || ev.key === 'Tab') && !ev.metaKey && !ev.ctrlKey) { pick(toks[AC.cur]); return true; }
      if (ev.key === 'Escape') { closeAC(); return true; }
      return false;
    };
    draw();
    // 放在光标下面
    const sel = getSelection(); let rc = sel.rangeCount ? sel.getRangeAt(0).getBoundingClientRect() : null;
    if (!rc || (!rc.width && !rc.height && !rc.left)) rc = t.getBoundingClientRect();
    const bw = AC.box.offsetWidth, bh = AC.box.offsetHeight;
    let x = Math.min(rc.left, innerWidth - bw - 8), y = rc.bottom + 6;
    if (y + bh > innerHeight - 8) y = Math.max(8, rc.top - bh - 6);
    AC.box.style.left = Math.max(8, x) + 'px'; AC.box.style.top = y + 'px';
  }
  function startEdit(el, isNew = false) {
    S.sel = [el.id]; S.textSel = null; S.newTextId = isNew ? el.id : null;
    S.editingId = null; renderCanvas(); S.editingId = el.id;
    mountEditable(el, isNew ? { focus: true, caret: 0 } : { focus: true, selectAll: true });
    renderOverlay(); renderRight();
  }
  // 把正在编辑的文字画成可编辑状态。focus=false 时用浅蓝底标出选中的字（焦点在右栏时）
  function mountEditable(el, o) {
    o = o || {};
    const n = nodes[el.id];
    if (!n) return null;
    const raw = M.renderEl(el, editorCtx({ raw: true, chips: !S.showTok, hl: o.focus ? null : S.textSel }));
    n.replaceWith(raw); nodes[el.id] = raw;
    const t = raw._inner;
    t.classList.add('editing');
    t.contentEditable = 'true'; t.spellcheck = false;
    if (S.newTextId === el.id && el.autoW) t.style.minWidth = '1ch';
    const sync = () => { M.setSegs(el, readEditDom(t)); M.measureText(S.doc, nodes, S.zoom); renderOverlay(); renderLeftIfLayersSoon(); };
    // 末尾空行用的零宽空格：一旦这行打了字就去掉。Safari 遇到夹着零宽空格的文字，光标位置和实际字形对不上（越打越偏）
    const dropZW = () => {
      const sel = getSelection(), an = sel.anchorNode, ao = sel.anchorOffset;
      const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) {
        const v = n.nodeValue; if (v.length < 2 || !v.includes('\u200b')) continue;
        const pre = n === an ? v.slice(0, ao) : null;
        n.nodeValue = v.replace(/\u200b/g, '');
        if (pre != null) { const r = document.createRange(); r.setStart(n, pre.replace(/\u200b/g, '').length); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); }
      }
    };
    t.addEventListener('input', (ev) => { if (!ev.isComposing) { dropZW(); sync(); tokAC(t, el); } });
    t.addEventListener('compositionend', () => { dropZW(); sync(); tokAC(t, el); });
    t.addEventListener('focus', () => t.querySelectorAll('.mk-hl').forEach((x) => x.classList.remove('mk-hl')));
    // 换行和粘贴由程序自己插入（浏览器会把换行变成段落块，读回来时容易丢）
    const insertAtCaret = (str) => {
      const range = editRange(t);
      if (range) t.querySelectorAll('[data-tok]').forEach((field) => {
        if (range.intersectsNode(field)) detachEditField(field);
      });
      sync();
      const o = caretOffsets(t) || { s: el.text.length, e: el.text.length };
      M.replaceText(el, o.s, o.e, str);
      const nt = mountEditable(el, { focus: true, caret: o.s + str.length });
      M.measureText(S.doc, nodes, S.zoom); renderOverlay(); renderLeftIfLayersSoon();
      return nt;
    };
    t.addEventListener('paste', (ev) => { ev.preventDefault(); insertAtCaret((ev.clipboardData.getData('text/plain') || '').replace(/\r\n?/g, '\n')); });
    t.addEventListener('keydown', (ev) => {
      if (AC && AC.t === t && !ev.isComposing && AC.keys(ev)) { ev.preventDefault(); ev.stopPropagation(); return; }
      if (ev.key === 'Escape' || (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey))) { ev.preventDefault(); endEdit(); }
      else if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229) { ev.preventDefault(); insertAtCaret('\n'); }
      ev.stopPropagation();
    });
    t.addEventListener('beforeinput', (ev) => {
      // 兜底：其他方式触发的换行（比如输入法、菜单）也走同一条路
      if ((ev.inputType === 'insertParagraph' || ev.inputType === 'insertLineBreak') && !ev.isComposing) { ev.preventDefault(); insertAtCaret('\n'); }
    });
    t.addEventListener('blur', (ev) => setTimeout(() => {
      if (S.editingId !== el.id) return;
      const to = ev.relatedTarget, a = document.activeElement;
      if (a && a.classList && a.classList.contains('editing')) return; // 编辑区域重画了，焦点还在文字里
      // 去右栏改样式、点字段行、开弹窗：都继续编辑
      if (S.panelDown || (to && to.closest && to.closest('.fl-row, #right-body, #modal')) || (a && a !== document.body && a.closest && a.closest('#right-body, #modal'))) return;
      endEdit();
    }, 0));
    if (o.focus) {
      t.focus();
      const sel = getSelection(), r = document.createRange();
      if (o.selectAll) r.selectNodeContents(t);
      else if (o.caret != null) setRangeAt(t, r, o.caret, o.caret);
      else if (S.textSel) setRangeAt(t, r, S.textSel.s, S.textSel.e);
      else { r.selectNodeContents(t); r.collapse(false); }
      sel.removeAllRanges(); sel.addRange(r);
    }
    return t;
  }
  function detachEditField(field) {
    delete field.dataset.tok;
    delete field.dataset.tokValue;
    field.classList.remove('mk-chip');
  }
  // 从可编辑区域读回文字和每段的样式
  function readEditDom(root) {
    const segs = [];
    // 浏览器会在可编辑区域末尾自动塞一个 <br> 占位，它不是用户打的换行
    let lastNode = root; while (lastNode.lastChild) lastNode = lastNode.lastChild;
    const walk = (node, st) => node.childNodes.forEach((c) => {
      if (c.nodeType === 3) segs.push({ t: c.nodeValue.replace(/​/g, ''), st });
      else if (c.nodeName === 'BR') { if (c !== lastNode) segs.push({ t: '\n', st }); } // 末尾自动塞的 <br> 不算
      else if (c.nodeType === 1) {
        if (c.dataset.tok) {
          if (c.textContent.replace(/\u200b/g, '') === c.dataset.tokValue) {
            segs.push({ t: c.dataset.tok, st });
            return;
          }
          detachEditField(c);
        }
        let st2 = st;
        if (c.dataset && c.dataset.st) { try { st2 = JSON.parse(c.dataset.st); } catch (e) {} }
        const block = c.nodeName === 'DIV' || c.nodeName === 'P';
        // 段落块前面要补一个换行（除非前面已经是换行或者什么都没有）
        if (block) { const txt = segs.map((x) => x.t).join(''); if (txt && !txt.endsWith('\n')) segs.push({ t: '\n', st }); }
        walk(c, st2);
      }
    });
    walk(root, {});
    return M.normSegs(segs);
  }
  // 可编辑区域里的“单位”：普通文字节点按字数算，字段小块按 {字段} 的长度算（和 el.text 的位置一一对应）
  function editUnits(t) {
    const out = [];
    const walk = (n) => n.childNodes.forEach((c) => {
      if (c.nodeType === 3) out.push({ node: c, len: c.nodeValue.replace(/\u200b/g, '').length, text: true });
      else if (c.nodeType === 1 && c.dataset && c.dataset.tok) out.push({ node: c, len: c.dataset.tok.length, chip: true });
      else if (c.nodeType === 1) walk(c);
    });
    walk(t);
    return out;
  }
  const zwBefore = (str, off) => off - str.slice(0, off).replace(/\u200b/g, '').length;
  function rawOffset(units, container, offset, edge) {
    const r = document.createRange(); r.setStart(container, offset); r.collapse(true);
    let p = 0;
    for (const u of units) {
      if (u.text && container === u.node) return p + offset - zwBefore(u.node.nodeValue, offset);
      if (u.chip && u.node.contains(container)) {
        const atStart = offset === 0;
        const atEnd = offset === (container.nodeValue?.length ?? container.childNodes.length);
        return edge === 'start' ? p + (atEnd ? u.len : 0) : p + (atStart ? 0 : u.len);
      }
      // 这个单位从光标之后才开始：光标在它前面
      if (r.comparePoint(u.node, 0) >= 0 && !(u.text && u.node.contains(container))) return p;
      p += u.len;
    }
    return p;
  }
  function editRange(t) {
    const sel = getSelection();
    if (!sel.rangeCount) return null;
    const r = sel.getRangeAt(0);
    return t.contains(r.startContainer) && t.contains(r.endContainer) ? r : null;
  }
  function caretOffsets(t) {
    const r = editRange(t);
    if (!r) return null;
    const units = editUnits(t);
    const s = rawOffset(units, r.startContainer, r.startOffset, r.collapsed ? 'caret' : 'start');
    return { s, e: r.collapsed ? s : rawOffset(units, r.endContainer, r.endOffset, 'end') };
  }
  function setRangeAt(t, r, s, e) {
    const units = editUnits(t);
    const place = (x, start) => {
      let p = 0;
      for (const u of units) {
        if (u.text && x <= p + u.len) {
          // 跳过零宽占位字符，换算成节点里的位置
          let k = 0, cnt = 0; const v = u.node.nodeValue;
          while (k < v.length && cnt < x - p) { if (v[k] !== '\u200b') cnt++; k++; }
          start ? r.setStart(u.node, k) : r.setEnd(u.node, k); return true;
        }
        if (u.chip && x < p + u.len) { (x <= p ? (start ? r.setStartBefore(u.node) : r.setEndBefore(u.node)) : (start ? r.setStartAfter(u.node) : r.setEndAfter(u.node))); return true; }
        if (u.chip && x === p + u.len && units[units.indexOf(u) + 1] == null) { start ? r.setStartAfter(u.node) : r.setEndAfter(u.node); return true; }
        p += u.len;
      }
      return false;
    };
    if (!place(s, true)) { r.selectNodeContents(t); r.collapse(false); return; }
    if (!place(e, false)) r.collapse(true);
  }
  // 编辑时记住选中了哪几个字（之后焦点去了右栏也还记得）
  let selT;
  document.addEventListener('selectionchange', () => {
    if (!S.editingId) return;
    const n = nodes[S.editingId];
    if (!n || !n._inner || document.activeElement !== n._inner) return;
    const o = caretOffsets(n._inner); if (!o) return;
    const prev = S.textSel ? S.textSel.s + ',' + S.textSel.e : '';
    S.textSel = o.e > o.s ? o : null;
    if (prev !== (S.textSel ? S.textSel.s + ',' + S.textSel.e : '')) { clearTimeout(selT); selT = setTimeout(renderRight, 120); }
  });
  document.addEventListener('pointerdown', (e) => { S.panelDown = !!e.target.closest?.('#right-body, .fl-row, #modal'); }, true);
  document.addEventListener('pointerup', () => setTimeout(() => (S.panelDown = false), 150), true);
  function refreshEditing() {
    const el = S.editingId && getEl(S.editingId);
    if (!el) return;
    // 焦点还在文字里（比如拖右栏小图标时）：重画后把焦点和选区放回去，不要结束编辑
    const n = nodes[el.id], hadFocus = !!(n && n._inner && document.activeElement === n._inner);
    mountEditable(el, { focus: hadFocus });
    M.measureText(S.doc, nodes, S.zoom); renderOverlay();
  }
  // 改文字样式：编辑时选中了几个字就只改这几个字，否则改整段
  function setTextStyle(el, key, v) {
    const range = S.editingId === el.id && S.textSel;
    if (range) M.styleRange(el, range.s, range.e, { [key]: v });
    else {
      el[key] = v;
      if (el.segs) { el.segs.forEach((sg) => delete sg.st[key]); M.setSegs(el, el.segs); }
    }
    if (S.editingId === el.id) refreshEditing();
  }
  function endEdit(focusStage = true) {
    closeAC();
    if (!S.editingId) return;
    const pending = emptyNewText();
    if (pending) {
      S.doc.els = S.doc.els.filter((el) => el !== pending);
      S.sel = S.sel.filter((id) => id !== pending.id);
    }
    S.editingId = null; S.newTextId = null; S.textSel = null;
    renderCanvas(); renderRight(); renderLeftIfLayers(); checkpoint();
    if (focusStage) stage.focus({ preventScroll: true });
  }

  // 从模块库拖入
  stage.addEventListener('dragover', (e) => {
    if (S.mode !== 'design') return;
    const types = e.dataTransfer.types;
    if (types.includes('text/x-cartonly-layers')) {
      const board = boardAt(e);
      markBoardDrop(board);
      if (board) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
    } else if (['text/x-module', 'text/x-element', 'text/x-field', 'Files'].some((type) => types.includes(type))) {
      e.preventDefault(); e.dataTransfer.dropEffect = 'copy';
    }
  });
  stage.addEventListener('dragleave', (e) => { if (!stage.contains(e.relatedTarget)) markBoardDrop(null); });
  stage.addEventListener('drop', (e) => {
    if (S.mode !== 'design') return;
    const layerMove = e.dataTransfer.getData('text/x-cartonly-layers');
    if (layerMove) {
      e.preventDefault();
      const to = boardAt(e);
      markBoardDrop(null);
      if (to) dropLayersOnBoard(layerMove, to, canvasPoint(e));
      return;
    }
    activateBoardAt(e);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      // 拖进图片：放到图片框上就替换那张图，否则新建图片（SVG 照旧变成可改颜色的矢量图）
      e.preventDefault(); e.stopPropagation();
      const hit = pickAt(e);
      importImageFiles(e.dataTransfer.files, toMM(e), hit && hit.type === 'image' ? hit : null);
      return;
    }
    const fl = e.dataTransfer.getData('text/x-field');
    if (fl) {
      e.preventDefault();
      // 拖到某段文字上：并入那段文字；拖到空白处：新建一段
      const hit = pickAt(e);
      addFieldLine(JSON.parse(fl), hit && hit.type === 'text' ? { target: hit } : { forceNew: true, at: toMM(e) });
      return;
    }
    const ek = e.dataTransfer.getData('text/x-element');
    if (ek) { e.preventDefault(); const d = M.ELEMENTS.find((x) => x.k === ek); if (d) insertElement(d, toMM(e)); return; }
    const i = e.dataTransfer.getData('text/x-module');
    if (!i) return;
    e.preventDefault();
    const lm = libraryModules().find((x) => x.id === i);
    if (lm) insertModule({ make: () => modEls(lm) }, toMM(e));
  });

  // 以鼠标位置为中心缩放；一帧最多重画一次，双指缩放才跟手
  let zoomReq = null, zoomRaf = 0;
  function zoomTo(z, cx, cy) {
    zoomReq = { z, cx, cy };
    if (zoomRaf) return;
    zoomRaf = requestAnimationFrame(() => {
      const q = zoomReq; zoomReq = null; zoomRaf = 0;
      if (S.mode === 'design') {
        const before = canvasPoint({ clientX: q.cx, clientY: q.cy });
        setZoom(q.z);
        centerCanvasPoint(before, q.cx, q.cy);
        savePrefs();
      } else setSheetZoom(q.z);
    });
  }
  const curZoom = () => (zoomReq ? zoomReq.z : S.mode === 'design' ? S.zoom : S.sheetZoom);
  // Safari 的触摸板双指缩放走 gesture 事件，不走 ctrl+滚轮。
  // Safari 会把整个手势发给开始时手指下的那个元素；缩放中途重画会把它换掉，后面的事件就丢了（放在唛头上会卡）。
  // 所以手势进行中只用 CSS 放大看着，不重画；松手后再按最终比例画一次。
  let gesture = null;
  stage.addEventListener('wheel', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    if (gesture) return;
    // 触摸板双指缩放每次只给很小的 deltaY，照原样；鼠标滚轮一格是 100 左右，限制成每格约 15%
    const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
    zoomTo(curZoom() * Math.exp(-Math.max(-14, Math.min(14, dy)) * 0.01), e.clientX, e.clientY);
  }, { passive: false });
  stage.addEventListener('gesturestart', (e) => {
    e.preventDefault();
    const el = S.mode === 'design' ? inner : $('#sheets');
    const r = el.getBoundingClientRect(), z0 = curZoom();
    const [lo, hi] = S.mode === 'design' ? [0.2, 24] : [0.15, 2];
    gesture = { el, z0, lo: lo / z0, hi: hi / z0, sc: 1, cx: e.clientX, cy: e.clientY };
    el.style.transformOrigin = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
  });
  stage.addEventListener('gesturechange', (e) => {
    e.preventDefault(); if (!gesture) return;
    gesture.sc = Math.max(gesture.lo, Math.min(gesture.hi, e.scale));
    gesture.el.style.transform = `scale(${gesture.sc})`;
  });
  stage.addEventListener('gestureend', (e) => {
    e.preventDefault(); if (!gesture) return;
    const g = gesture; gesture = null;
    g.el.style.transform = ''; g.el.style.transformOrigin = '';
    if (g.sc !== 1) zoomTo(g.z0 * g.sc, g.cx, g.cy);
  });
  // 画布外（工具栏、侧栏）也不让 Safari 把整页缩放
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  function setScaleMode(on) {
    S.scaleMode = !!on; renderToolbar(); renderOverlay();
  }
  function setZoom(z) {
    S.autoFit = false;
    S.zoom = Math.max(0.2, Math.min(24, z));
    renderCanvas(); renderToolbar(); savePrefs();
  }
  function setSheetZoom(z) { S.sheetZoom = Math.max(0.15, Math.min(2, z)); renderSheets(); renderToolbar(); }
  function fitZoom(remember = true) {
    if (S.home || S.mode !== 'design') return;
    const b = canvasBounds(), a = stageAvail();
    if (a.w <= 0 || a.h <= 0) return;
    S.autoFit = true;
    const padX = Math.min(STAGE_PAD, a.w * 0.09), padY = Math.min(STAGE_PAD, a.h * 0.12);
    const dockReserve = $('#dock').offsetHeight;
    S.zoom = Math.max(0.2, Math.min((a.w - 2 * padX) / b.w, (a.h - 2 * padY - dockReserve) / b.h, 12));
    renderCanvas(); renderToolbar();
    restoreCanvasCamera({ x: b.x + b.w / 2, y: b.y + b.h / 2 + dockReserve / (2 * S.zoom) });
    if (remember) savePrefs();
  }
  function fitSheet() {
    const plan = computeLayout();
    fitSheetZoom(plan);
    renderSheets(); renderToolbar();
  }
  function fitSheetZoom(plan) {
    S.sheetZoom = Math.max(0.15, Math.min((stage.clientWidth - 64) / (plan.pw * PXMM), (stage.clientHeight - 80) / (plan.ph * PXMM)));
  }

  // ---------------- 编辑操作 ----------------
  // ---------- 底部工具栏（像 Figma）：选一个工具，在画板上点一下放默认大小，或直接拖出大小 ----------
  const TOOLS = {
    select: { t: '选择', icon: 'tsel', key: 'V' },
    hand: { t: '抓手：拖动画布（按住空格也行）', icon: 'thand', key: 'H' },
    text: { t: '文字', icon: 'etext', el: 'text', key: 'T' },
    rect: { t: '矩形', icon: 'erect', el: 'rect', key: 'R' },
    ellipse: { t: '椭圆', icon: 'eellipse', el: 'ellipse', key: 'O' },
    triangle: { t: '三角形', icon: 'etri', el: 'triangle' },
    diamond: { t: '菱形', icon: 'edia', el: 'diamond' },
    line: { t: '直线', icon: 'eline', el: 'line', key: 'L' },
    arrow: { t: '箭头', icon: 'earrow', el: 'arrow', key: '⇧L' },
    image: { t: '图片 / Logo', icon: 'eimage', key: '⇧⌘K' },
    ean: { t: 'EAN-13 商品条码', icon: 'ebar', el: 'ean', key: 'B' },
    itf: { t: 'ITF-14 箱码', icon: 'ebar', el: 'itf' },
    c128: { t: 'Code 128 条码', icon: 'ebar', el: 'c128' },
    gs1: { t: 'GS1-128 物流条码', icon: 'ebar', el: 'gs1' },
    qr: { t: '二维码', icon: 'eqr', el: 'qr', key: 'Q' },
    dm: { t: 'DataMatrix 码', icon: 'edm', el: 'dm' },
    table: { t: '表格', icon: 'etable', el: 'table' },
  };
  const SHAPE_TOOLS = ['rect', 'ellipse', 'triangle', 'diamond', 'line', 'arrow'], CODE_TOOLS = ['ean', 'itf', 'c128', 'gs1'], QR_TOOLS = ['qr', 'dm'];
  function setTool(t) {
    if (t === 'image') { pickImage(); t = 'select'; }
    S.tool = t;
    if (SHAPE_TOOLS.includes(t)) S.lastShape = t;
    if (CODE_TOOLS.includes(t)) S.lastCode = t;
    if (QR_TOOLS.includes(t)) S.lastQr = t;
    if (t !== 'select') { if (S.editingId) endEdit(); if (S.scaleMode) setScaleMode(false); }
    stage.classList.toggle('tool-create', t !== 'select' && t !== 'hand');
    stage.classList.toggle('tool-hand', t === 'hand');
    renderDock();
  }
  function renderDock() {
    const dk = $('#dock'); if (!dk) return;
    dk.innerHTML = '';
    const show = S.mode === 'design';
    dk.classList.toggle('hidden', !show);
    if (!show) return;
    const cur = S.tool || 'select';
    const tip = (k) => `${TOOLS[k].t}${TOOLS[k].key ? '　' + TOOLS[k].key : ''}`;
    const btn = (k, group) => {
      const on = group ? group.includes(cur) : cur === k;
      const b = h('button', { class: 'dock-btn' + (on ? ' on' : ''), type: 'button', 'data-tip': tip(k), 'aria-label': TOOLS[k].t, 'aria-pressed': String(on), onClick: () => setTool(k) }, ic(TOOLS[k].icon));
      if (!group) return b;
      const c = h('button', { class: 'dock-caret' + (on ? ' on' : ''), type: 'button', 'aria-label': '选择其他' + (group === CODE_TOOLS ? '条码' : group === QR_TOOLS ? '二维码' : '图形'), onClick: (e) => popMenu(e.currentTarget, group.map((g) => [tip(g), () => setTool(g)])) }, h('span', { class: 'caret' }));
      return h('div', { class: 'dock-grp' }, b, c);
    };
    const sep = () => h('span', { class: 'dock-sep', 'aria-hidden': 'true' });
    add(dk,
      btn('select'), btn('hand'), sep(),
      btn('text'), btn(S.lastShape || 'rect', SHAPE_TOOLS), btn('image'), btn(S.lastCode || 'ean', CODE_TOOLS), btn(S.lastQr || 'qr', QR_TOOLS), btn('table'), sep(),
      h('button', { class: 'dock-btn dock-txt', type: 'button', 'data-tip': '插入字段行（ITEM NO.、QTY…），选中文字时加到那段里', onClick: (e) => popMenu(e.currentTarget, allFieldLines().map((fl) => [fl.label, () => addFieldLine(fl, {})])) }, ic('nfield'), h('span', null, '字段')),
      h('button', { class: 'dock-btn dock-txt', type: 'button', 'data-tip': '在左栏打开模块库', onClick: () => { S.leftTab = 'modules'; renderLeft(); } }, ic('nmod'), h('span', null, '模块')));
  }
  // ---------- 复制样式 / 粘贴样式（⌥⌘C / ⌥⌘V） ----------
  const GEO_KEYS = ['id', 'type', 'x', 'y', 'w', 'h', 'rot', 'text', 'segs', 'src', 'g', 'locked', 'hidden', 'name', 'data', 'code', 'fmt', 'crop', 'flipX', 'flipY', 'autoW', 'vertical', 'wrap', 'svg', 'parts', 'natW', 'natH', 'cond', 'vary', 'ar', 'cells', 'rows', 'cols', 'sym'];
  const SHAPES = ['rect', 'ellipse', 'triangle', 'diamond', 'line', 'arrow'];
  const styleKind = (el) => (SHAPES.includes(el.type) ? 'shape' : el.type);
  function copyStyle() {
    const el = selEls()[0]; if (!el) return;
    const st = {}; Object.keys(el).forEach((k) => { if (!GEO_KEYS.includes(k) && !k.startsWith('_')) st[k] = M.clone(el[k]); });
    if (el.type === 'text') STYLE_KEYS.forEach((k) => { const v = textVal(el, k); if (v !== MIX) st[k] = v; });
    S.styleClip = { kind: styleKind(el), st };
    toast('已复制样式，选中别的元素后按 ⌥⌘V 粘贴');
  }
  function pasteStyle() {
    const c = S.styleClip; if (!c) { toast('还没有复制样式：先选中一个元素按 ⌥⌘C'); return; }
    const els = selEls().filter((e) => !e.locked && styleKind(e) === c.kind);
    if (!els.length) { toast('样式只能粘贴到同一类元素上（文字→文字、图形→图形）'); return; }
    els.forEach((el) => Object.entries(c.st).forEach(([k, v]) => { if (el.type === 'text' && STYLE_KEYS.includes(k)) setTextStyle(el, k, v); else el[k] = M.clone(v); }));
    commitRender(); toast(`已把样式粘贴到 ${els.length} 个元素`);
  }
  // ---------- 缩放 ----------
  function zoomToSel() {
    const els = selEls(); if (!els.length) { fitZoom(); return; }
    const u = M.unionBox(els), a = stageAvail();
    setZoom(Math.min((a.w - 160) / Math.max(u.w, 1), (a.h - 160) / Math.max(u.h, 1), 24));
    stage.scrollLeft = S.ox + (u.x + u.w / 2) * S.zoom - stage.clientWidth / 2;
    stage.scrollTop = S.oy + (u.y + u.h / 2) * S.zoom - stage.clientHeight / 2;
  }
  function zoomMenu(anchor) {
    const pct = (p) => [`${p}%`, () => setZoom(PXMM * p / 100), Math.round(S.zoom / PXMM * 100) === p ? 'on' : ''];
    popMenu(anchor, [['放大\t⌘+', () => setZoom(S.zoom * 1.25)], ['缩小\t⌘−', () => setZoom(S.zoom / 1.25)], '-',
      ['查看全部画板\t⇧1', fitZoom], ['缩放到选中的元素\t⇧2', zoomToSel, '', !S.sel.length], '-', pct(50), pct(100), pct(200), pct(400)]);
  }
  // ---------- 右键菜单 ----------
  stage.addEventListener('contextmenu', (e) => {
    if (S.mode !== 'design') return;
    e.preventDefault();
    if (S.editingId) return; // 编辑文字时交给浏览器
    if (S.tool && S.tool !== 'select') setTool('select');
    const titleId = e.target.closest('[data-frame-title]')?.dataset.frameTitle;
    const i = titleId && S.doc.boards.findIndex((board) => board.id === titleId);
    if (i !== undefined && i >= 0) { boardMenu({ x: e.clientX, y: e.clientY }, i); return; }
    activateBoardAt(e);
    const el = pickAt(e), at = toMM(e);
    if (el && !S.sel.includes(el.id)) { S.sel = selTarget(el); renderOverlay(); renderRight(); renderLeftIfLayers(); }
    if (!el && S.sel.length && !e.shiftKey) { S.sel = []; renderOverlay(); renderRight(); renderLeftIfLayers(); }
    const els = selEls(), n = els.length, one = n === 1 ? els[0] : null, grp = selGroup();
    const pt = { x: e.clientX, y: e.clientY };
    const pasteHere = () => { if (!S.clip) return; const u = M.unionBox(S.clip); const copies = regroup(S.clip.map((x) => Object.assign(M.clone(x), { id: M.uid(), x: M.r2(x.x - u.x + at.x), y: M.r2(x.y - u.y + at.y) })), true); S.doc.els.push(...copies); S.sel = copies.map((x) => x.id); commitRender(); };
    if (!n) {
      popMenu(pt, [
        ['粘贴到这里\t⌘V', pasteHere, '', !S.clip], '-',
        ['全选\t⌘A', () => { S.sel = S.doc.els.filter((x) => !x.locked && !x.hidden).map((x) => x.id); renderOverlay(); renderRight(); renderLeftIfLayers(); }, '', !S.doc.els.length],
        ['适合窗口\t⇧1', fitZoom],
        [Grid.on ? '隐藏网格\t⌘\'' : '显示网格\t⌘\'', () => setGrid({ on: !Grid.on })],
        [Grid.rulers !== false ? '隐藏标尺\t⇧R' : '显示标尺\t⇧R', () => setGrid({ rulers: Grid.rulers === false })],
        ['在这里加竖参考线', () => addGuideAt('x', at.x)], ['在这里加横参考线', () => addGuideAt('y', at.y)],
        guidesOf().x.length + guidesOf().y.length ? ['清除这张唛头的参考线', () => { const g = guidesOf(); g.x = []; g.y = []; commitRender(); }] : null,
        [S.showTok ? '显示字段的实际内容' : '显示字段名 { }', () => { S.showTok = !S.showTok; renderCanvas(); renderToolbar(); renderStatus(); }],
        '-',
        ['插入字段行…', () => popMenu(pt, allFieldLines().map((fl) => [fl.label, () => addFieldLine(fl, { at })]))],
        ['快速操作…\t⌘K', openPalette],
      ]);
      return;
    }
    const allLocked = els.every((x) => x.locked), allHidden = els.every((x) => x.hidden);
    popMenu(pt, [
      one && one.type === 'text' ? ['编辑文字\tEnter', () => startEdit(one)] : null,
      one && one.type === 'image' && one.src ? ['裁切图片\tEnter', () => enterCrop(one)] : null,
      one && one.type === 'image' ? ['换一张图片…', () => pickImage(one)] : null,
      '-',
      ['复制\t⌘C', copySel], ['剪切\t⌘X', () => { copySel(); deleteSel(); }], ['粘贴到这里\t⌘V', pasteHere, '', !S.clip], ['复制一份\t⌘D', () => duplicateSel(3)],
      '-',
      ['复制样式\t⌥⌘C', copyStyle, '', n !== 1], ['粘贴样式\t⌥⌘V', pasteStyle, '', !S.styleClip],
      '-',
      n > 1 && !grp ? ['编组\t⌘G', groupSel] : null,
      grp ? ['取消编组\t⇧⌘G', ungroupSel] : null,
      ['置于顶层\t⇧⌘]', () => reorder(2)], ['上移一层\t⌘]', () => reorder(1)], ['下移一层\t⌘[', () => reorder(-1)], ['置于底层\t⇧⌘[', () => reorder(-2)],
      '-',
      [allLocked ? '解锁' : '锁定', () => { els.forEach((x) => { x.locked = !allLocked; }); if (!allLocked) S.sel = []; commitRender(); }],
      [allHidden ? '显示' : '隐藏（不打印）', () => { els.forEach((x) => { x.hidden = !allHidden; }); commitRender(); }],
      ['缩放到这里\t⇧2', zoomToSel],
      ['存为模块…', () => openSaveAsModule(els)],
      '-',
      ['删除\tDelete', deleteSel, 'danger'],
    ]);
  });
  // ---------- 快速操作（⌘K）：搜命令、字段、模块、箱规、文件 ----------
  function paletteItems() {
    const out = [], cmd = (t, run, kb, kw) => out.push({ g: '命令', t, kb, kw, run });
    const d = S.mode === 'design';
    if (d) {
      Object.entries(TOOLS).forEach(([k, T]) => { if (k !== 'select' && k !== 'hand') out.push({ g: '放元素', t: T.t, kb: T.key, kw: k, run: () => (k === 'image' ? pickImage() : setTool(k)) }); });
      allFieldLines().forEach((fl) => out.push({ g: '插入字段行', t: fl.label, kw: fl.text || '', run: () => addFieldLine(fl, {}) }));
      libraryModules().forEach((lm) => out.push({ g: '插入模块', t: lm.title, run: () => insertModule({ make: () => modEls(lm) }) }));
    }
    cmd('排版打印', () => setMode('layout'), '⌘P', 'print dayin');
    cmd('回到设计', () => setMode('design'), '', 'design sheji');
    cmd('保存', saveDoc, '⌘S', 'save baocun');
    cmd('另存为新文件', saveAs, '⇧⌘S', 'save as');
    cmd('新建唛头', openNewModal, '', 'new xinjian');
    cmd('从 Excel 粘贴导入箱规', openImportModal, '', 'excel import daoru');
    cmd('导出备份', exportBackup, '', 'backup');
    cmd('打印记录', openPrintLog, '', 'print log history jilu dayin');
    cmd('导出客户确认稿…', openApprovalModal, '', 'pdf export approval queren kehu');
    cmd('设置', () => openSettings(), '⌘,', 'settings shezhi');
    cmd('查看快捷键', () => openSettings('keys'), '', 'keys kuaijiejian');
    if (d) {
      cmd('撤销', undo, '⌘Z', 'undo'); cmd('重做', redo, '⇧⌘Z', 'redo');
      cmd('适合窗口', fitZoom, '⇧1', 'zoom fit'); cmd('缩放到 100%', () => setZoom(PXMM), '⌘0', 'zoom');
      cmd(Grid.on ? '隐藏网格' : '显示网格', () => setGrid({ on: !Grid.on }), "⌘'", 'grid wangge');
      cmd(Grid.rulers !== false ? '隐藏标尺' : '显示标尺', () => setGrid({ rulers: Grid.rulers === false }), '⇧R', 'ruler biaochi');
      cmd(Grid.guides !== false ? '隐藏参考线' : '显示参考线', () => setGrid({ guides: Grid.guides === false }), '', 'guide cankaoxian');
      cmd('在唛头中线加参考线', () => { const g = guidesOf(); g.x.push(M.r2(S.doc.mark.w / 2)); g.y.push(M.r2(S.doc.mark.h / 2)); commitRender(); }, '', 'guide center');
      cmd('清除这张唛头的参考线', () => { const g = guidesOf(); g.x = []; g.y = []; commitRender(); }, '', 'guide clear');
      cmd(S.showTok ? '显示字段的实际内容' : '显示字段名', () => { S.showTok = !S.showTok; renderCanvas(); renderToolbar(); }, '', 'token');
      cmd('全选', () => { S.sel = S.doc.els.filter((x) => !x.locked && !x.hidden).map((x) => x.id); renderOverlay(); renderRight(); }, '⌘A', 'select all');
      if (S.sel.length) {
        cmd('复制一份', () => duplicateSel(3), '⌘D', 'duplicate'); cmd('删除选中', deleteSel, 'Delete', 'delete');
        cmd('复制样式', copyStyle, '⌥⌘C', 'style'); if (S.styleClip) cmd('粘贴样式', pasteStyle, '⌥⌘V', 'style');
        cmd('存为模块', () => openSaveAsModule(selEls()), '', 'module mokuai');
        ['l', 'ch', 'r', 't', 'cv', 'b'].forEach((k, i) => cmd(['左对齐', '水平居中', '右对齐', '顶对齐', '垂直居中', '底对齐'][i], () => align(k), '', 'align duiqi'));
      }
    }
    Object.values(Store.data.specs).forEach((sp) => out.push({ g: '切换箱规', t: specName(sp), kw: Object.values(sp).filter((v) => typeof v === 'string').join(' '), on: sp.id === S.specId, run: () => setSpec(sp.id) }));
    if (LocalFiles) {
      cmd('打开文件…', chooseProject, '⌘O', 'open');
      localLibrary.recent.forEach((item) => out.push({ g: '最近文件', t: item.name, kw: item.directory, run: () => openNativeFile(item.path) }));
    } else {
      Object.values(Store.data.templates).forEach((t) => { if (t.id !== S.doc.id) out.push({ g: '打开文件', t: fileName(t), run: () => openDoc(t) }); });
    }
    return out;
  }
  function paletteScore(it, q) {
    if (!q) return it.g === '命令' || it.g === '放元素' ? 1 : 0;
    const hay = (it.t + ' ' + (it.kw || '') + ' ' + it.g).toLowerCase();
    const i = hay.indexOf(q); if (i >= 0) return 100 - i - (it.t.toLowerCase().startsWith(q) ? -50 : 0);
    let j = 0; for (const ch of hay) { if (ch === q[j]) j++; if (j === q.length) return 10; }
    return 0;
  }
  function openPalette() {
    document.querySelectorAll('.palette-back').forEach((x) => x.remove());
    if (S.editingId) endEdit();
    const all = paletteItems();
    let shown = [], cur = 0;
    const inp = h('input', { class: 'palette-inp', placeholder: '搜索命令、字段、模块、箱规、文件…', 'aria-label': '快速操作', autocomplete: 'off', spellcheck: 'false' });
    const list = h('div', { class: 'palette-list', role: 'listbox' });
    const back = h('div', { class: 'palette-back', onPointerdown: (e) => { if (e.target === back) close(); } }, h('div', { class: 'palette', role: 'dialog', 'aria-label': '快速操作' }, inp, list, h('div', { class: 'palette-foot' }, '↑↓ 选择 · Enter 执行 · Esc 关闭')));
    const close = () => back.remove();
    const run = (it) => { close(); it.run(); };
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      shown = all.map((it) => [it, paletteScore(it, q)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 60).map((x) => x[0]);
      if (!q) shown.sort((a, b) => (a.g === '放元素') - (b.g === '放元素'));
      cur = Math.min(cur, Math.max(0, shown.length - 1));
      list.innerHTML = '';
      if (!shown.length) list.appendChild(h('div', { class: 'palette-empty' }, '没有找到'));
      shown.forEach((it, i) => list.appendChild(h('button', { type: 'button', role: 'option', class: 'palette-it' + (i === cur ? ' on' : ''), 'aria-selected': String(i === cur), onPointermove: () => { if (cur !== i) { cur = i; mark(); } }, onClick: () => run(it) },
        h('span', { class: 'pi-g' }, i && shown[i - 1].g === it.g ? '' : it.g), h('span', { class: 'pi-t' }, it.t, it.on ? h('span', { class: 'pi-on' }, '当前') : null), it.kb ? h('kbd', null, it.kb) : null)));
    };
    const mark = () => [...list.children].forEach((c, i) => { c.classList.toggle('on', i === cur); if (i === cur) c.scrollIntoView({ block: 'nearest' }); });
    inp.addEventListener('input', () => { cur = 0; draw(); });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark(); } }
      else if (e.key === 'Enter') { e.preventDefault(); if (shown[cur]) run(shown[cur]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    });
    document.body.appendChild(back); draw(); inp.focus();
  }
  // ---------- Tab：按图层顺序切换选中 ----------
  function cycleSel(dir) {
    const list = S.doc.els.filter((x) => !x.locked && !x.hidden); if (!list.length) return;
    const i = S.sel.length ? list.findIndex((x) => x.id === S.sel[S.sel.length - 1]) : -1;
    const n = list[(i + dir + list.length) % list.length];
    S.enteredGroup = n.g || null; S.sel = [n.id]; renderOverlay(); renderRight(); renderLeftIfLayers();
  }
  function finishCreate(d) {
    const def = M.ELEMENTS.find((x) => x.k === TOOLS[d.tool].el);
    if (!def) return;
    const el = Object.assign(def.make()[0], { id: M.uid() });
    const r = d.rect, px = 4 / S.zoom; // 拖动不到 4 像素算点击
    if (el.type === 'text') {
      checkpoint();
      const dragged = r && r.w > px;
      el.x = M.r2(dragged ? r.x : d.sx);
      el.y = M.r2(dragged ? r.y : d.sy);
      if (dragged) {
        el.w = M.r2(r.w);
        el.autoW = false;
        el.wrap = true;
      }
      S.doc.els.push(el);
      S.enteredGroup = null;
      setTool('select');
      startEdit(el, true);
      return;
    }
    if (d.tool === 'line' || d.tool === 'arrow') {
      const len = Math.hypot(d.ex - d.sx, d.ey - d.sy);
      if (len > px) {
        el.w = M.r2(len); el.rot = M.r1(((Math.atan2(d.ey - d.sy, d.ex - d.sx) * 180 / Math.PI) % 360 + 360) % 360);
        el.x = M.r2((d.sx + d.ex) / 2 - el.w / 2); el.y = M.r2((d.sy + d.ey) / 2 - el.h / 2);
      } else { el.x = M.r2(d.sx); el.y = M.r2(d.sy - el.h / 2); }
    } else if (r && r.w > px && r.h > px) {
      el.x = M.r2(r.x); el.y = M.r2(r.y); el.w = M.r2(r.w);
      el.h = M.r2(r.h);
    } else { el.x = M.r2(d.sx); el.y = M.r2(d.sy); }
    S.doc.els.push(el);
    S.sel = [el.id]; S.enteredGroup = null;
    setTool('select');
    commitRender();
  }
  function commitRender() { cleanGroups(); renderCanvas(); renderRight(); renderLeftIfLayers(); checkpoint(); }
  function insertModule(mod, at, topLeft) {
    if (S.mode !== 'design') setMode('design');
    const made = regroup(mod.make().map((e) => Object.assign(e, { id: M.uid() })), true);
    S.enteredGroup = null;
    S.doc.els.push(...made);
    S.sel = made.map((e) => e.id);
    renderCanvas(); // 先渲染测量文字尺寸
    const u = M.unionBox(made), mk = S.doc.mark;
    let tx, ty;
    if (topLeft) { tx = topLeft.x; ty = topLeft.y; }
    else if (at) { tx = at.x - u.w / 2; ty = at.y - u.h / 2; }
    else { tx = (mk.w - u.w) / 2; ty = (mk.h - u.h) / 2; }
    const dx = M.r1(tx - u.x), dy = M.r1(ty - u.y);
    made.forEach((e) => { e.x = M.r2(e.x + dx); e.y = M.r2(e.y + dy); });
    commitRender();
  }
  // ---------- 字段行：优先并入选中的文字，作为新的一行 ----------
  const hashKey = (str) => { let x = 5381; for (const c of str) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
  const flOverrides = () => (Store.data.settings || {}).fieldLineOverrides || {};
  // ---------- 拖动排序（模块、字段行） ----------
  function applyOrder(items, order, key) {
    if (!order || !order.length) return items;
    const idx = new Map(order.map((k, i) => [k, i]));
    return items.map((x, i) => ({ x, i })).sort((a, b) => {
      const ia = idx.has(key(a.x)) ? idx.get(key(a.x)) : 1e6 + a.i, ib = idx.has(key(b.x)) ? idx.get(key(b.x)) : 1e6 + b.i;
      return ia - ib;
    }).map((o) => o.x);
  }
  function moveInList(ids, from, to, after) {
    const a = ids.filter((x) => x !== from);
    let i = a.indexOf(to); if (i < 0) i = a.length; else if (after) i++;
    a.splice(i, 0, from);
    return a;
  }
  let sortDrag = null;
  const clearDropMarks = () => document.querySelectorAll('.drop-before, .drop-after').forEach((n) => n.classList.remove('drop-before', 'drop-after'));
  function makeSortable(node, kind, id, group, axis, onDrop) {
    node.addEventListener('dragstart', (e) => { sortDrag = { kind, id, group }; e.dataTransfer.effectAllowed = 'copyMove'; });
    node.addEventListener('dragend', () => { sortDrag = null; clearDropMarks(); });
    node.addEventListener('dragover', (e) => {
      if (!sortDrag || sortDrag.kind !== kind || sortDrag.group !== group || sortDrag.id === id) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      const r = node.getBoundingClientRect();
      const after = axis === 'x' ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
      clearDropMarks(); node.classList.add(after ? 'drop-after' : 'drop-before'); node._after = after;
    });
    node.addEventListener('dragleave', (e) => { if (!node.contains(e.relatedTarget)) node.classList.remove('drop-before', 'drop-after'); });
    node.addEventListener('drop', (e) => {
      if (!sortDrag || sortDrag.kind !== kind || sortDrag.group !== group) return;
      e.preventDefault(); e.stopPropagation();
      const from = sortDrag.id; sortDrag = null; clearDropMarks();
      if (from !== id) onDrop(from, id, !!node._after);
    });
  }
  const flKey = (fl) => (fl.custom ? fl.id : fl.key);
  function allFieldLines(includeHidden) {
    const ov = flOverrides();
    const builtin = [];
    M.MODULES.filter((m) => m.cat === 'field').forEach((m) => {
      const key = 'fl-' + hashKey(m.title), o = ov[key];
      if (o && o.hidden && !includeHidden) return;
      builtin.push({ key, builtin: true, modified: !!(o && !o.hidden), hidden: !!(o && o.hidden), label: o && o.label ? o.label : m.title, text: o && o.text ? o.text : m.line, st: o && o.st ? o.st : (m.font ? { font: m.font } : {}), orig: { label: m.title, text: m.line, st: m.font ? { font: m.font } : {} } });
    });
    const custom = ((Store.data.settings || {}).fieldLines || []).map((x) => Object.assign({ custom: true }, x));
    return applyOrder(custom.concat(builtin), (Store.data.settings || {}).fieldOrder, flKey);
  }
  async function setFlOverride(key, val) {
    const ov = Object.assign({}, flOverrides());
    if (val) ov[key] = val; else delete ov[key];
    await Store.putSettings({ fieldLineOverrides: ov });
    modCache = null;
  }
  function fieldTarget() {
    if (S.editingId) return getEl(S.editingId);
    const els = selEls();
    return els.length === 1 && els[0].type === 'text' ? els[0] : null;
  }
  // 在光标所在行的下面插入一行；光标在空行上就直接填进这一行
  function insertLineAt(value, pos, line) {
    if (!value.trim()) return { v: line, caret: line.length };
    pos = Math.max(0, Math.min(pos, value.length));
    const ls = value.lastIndexOf('\n', pos - 1) + 1, le0 = value.indexOf('\n', pos), le = le0 < 0 ? value.length : le0;
    if (!value.slice(ls, le).trim()) return { v: value.slice(0, ls) + line + value.slice(le), caret: ls + line.length };
    return { v: value.slice(0, le) + '\n' + line + value.slice(le), caret: le + 1 + line.length };
  }
  // 字段行自己的字体样式（没填的项跟随所在的那段文字）
  const flStyle = (fl) => { const o = {}; const st = (fl && fl.st) || {}; M.STYLE_KEYS.forEach((k) => { if (st[k] != null && st[k] !== '') o[k] = st[k]; }); return o; };
  function applyFlStyle(el, s, e, st) {
    const patch = {}; let any = false;
    for (const k in st) if (st[k] !== el[k]) { patch[k] = st[k]; any = true; }
    if (any && e > s) M.styleRange(el, s, e, patch);
  }
  M.applyFlStyle = applyFlStyle;
  let rightTa = null;
  // 按下字段行时记住光标在哪（之后焦点会移走）
  function captureCaret() {
    const a = document.activeElement;
    const n = S.editingId && nodes[S.editingId];
    if (n && n._inner && a === n._inner) {
      const sel = getSelection(); let pos = n._inner.textContent.length;
      if (sel.rangeCount && n._inner.contains(sel.focusNode)) { const r = document.createRange(); r.selectNodeContents(n._inner); r.setEnd(sel.focusNode, sel.focusOffset); pos = r.toString().length; }
      return { kind: 'edit', pos };
    }
    if (rightTa && a === rightTa) return { kind: 'ta', pos: rightTa.selectionEnd };
    return null;
  }
  function addFieldLine(fl, opts) {
    opts = opts || {};
    if (S.mode !== 'design') setMode('design');
    const target = opts.forceNew ? null : (opts.target || fieldTarget());
    if (!target) {
      // 样式：设置里的文字默认值 ← 字段行自己设的样式（不再照抄画板上最后一段文字）
      const el = M.newText(fl.text, Object.assign(flStyle(fl), { autoW: true, vertical: false, align: 'left' }));
      // 没指定位置时，放在最后一段文字的正下方；放不下再居中
      let tl = null;
      const last = S.doc.els.slice().reverse().find((e) => e.type === 'text' && !e.hidden && !e.rot);
      if (!opts.at && last) {
        const lineH = (el.fs || 16) * M.PT * (el.lh || 1.15);
        if (last.y + last.h + 1 + lineH <= S.doc.mark.h) tl = { x: last.x, y: M.r1(last.y + last.h + 1) };
      }
      insertModule({ make: () => [el] }, opts.at, tl);
      return;
    }
    // 正在画板上编辑这段文字：插到光标所在行的下面
    if (S.editingId === target.id && nodes[target.id] && nodes[target.id]._inner) {
      const cap = opts.caret && opts.caret.kind === 'edit' ? opts.caret : captureCaret();
      const pos = cap && cap.kind === 'edit' ? cap.pos : target.text.length;
      const res = insertLineAt(target.text, pos, fl.text);
      M.setTextKeep(target, res.v); applyFlStyle(target, res.caret - fl.text.length, res.caret, flStyle(fl));
      mountEditable(target, { focus: true, caret: res.caret });
      M.measureText(S.doc, nodes, S.zoom); renderOverlay();
      return;
    }
    // 右侧文字框里有光标：插到光标所在行的下面
    const taCaret = opts.caret && opts.caret.kind === 'ta' ? opts.caret.pos : (document.activeElement === rightTa ? rightTa.selectionEnd : null);
    if (rightTa && rightTa.isConnected && taCaret != null && S.sel[0] === target.id) {
      const res = insertLineAt(rightTa.value, taCaret, fl.text);
      rightTa.value = res.v; M.setTextKeep(target, res.v); applyFlStyle(target, res.caret - fl.text.length, res.caret, flStyle(fl)); rightTa.focus(); rightTa.setSelectionRange(res.caret, res.caret);
      renderCanvas(); checkpointSoon(); renderLeftIfLayersSoon();
      return;
    }
    { const base = target.text.replace(/\n+$/, ''); const nt = base.trim() ? base + '\n' + fl.text : fl.text; M.setTextKeep(target, nt); applyFlStyle(target, nt.length - fl.text.length, nt.length, flStyle(fl)); }
    S.sel = [target.id];
    commitRender();
  }
  function updateFieldHint() {
    const n = document.getElementById('field-hint'); if (!n) return;
    const t = fieldTarget();
    n.textContent = t ? `↳ ${(t.text.split('\n')[0] || '').slice(0, 16)}` : '';
    n.setAttribute('data-tip', t ? '⌥ 点击 = 新建一段' : '');
    n.parentNode.hidden = !t;
    n.parentNode.classList.toggle('fl-active', !!t);
  }
  // 字段行的字体样式：每项都可以留空 = 跟随所在的那段文字
  function flStyleEditor(st) {
    const num = (k, label, ph, step, min, max) => {
      const get = () => st[k] ?? fieldTarget()?.[k] ?? cfg().text[k];
      const input = h('input', { class: 'inp', type: 'number', step, min, max, value: st[k] ?? '', placeholder: ph,
        onInput: () => { if (Number.isNaN(input.valueAsNumber)) delete st[k]; else st[k] = input.valueAsNumber; } });
      const box = numberWithGrip(input, get, (v) => { st[k] = v; input.value = v; }, { step, min, max, onFinish: () => {} });
      return h('label', { class: 'field' }, h('span', { class: 'lbl' }, label), box);
    };
    const colorTxt = h('input', { class: 'inp', value: st.color || '', placeholder: '跟随', onInput: (e) => { const v = e.target.value.trim(); if (v) st.color = v; else delete st.color; } });
    const has = Object.keys(flStyle({ st })).length > 0;
    return h('details', { class: 'more', open: has },
      h('summary', null, '字体样式（可选）'),
      h('div', { class: 'more-body' },
      null,
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, '字体'), h('select', { class: 'inp', onChange: (e) => { if (e.target.value) st.font = e.target.value; else delete st.font; } },
        h('option', { value: '' }, '跟随所在文字'), Object.keys(M.FONTS).map((k) => h('option', { value: k, selected: st.font === k }, M.FONTS[k].label)))),
      h('div', { class: 'grid2' },
        num('fs', '字号 pt', '跟随', 0.5, 1, 400),
        num('weight', '字重', '跟随', 10, 100, 1000),
        num('wdth', '字宽 %', '跟随', 1, 25, 151),
        num('ls', '字距 em', '跟随', 0.01, -0.5, 2)),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, '颜色'), colorTxt)));
  }
  function openFieldLineModal(fl) {
    const isNew = !fl;
    const isBuiltin = !!(fl && fl.builtin);
    const d = fl ? Object.assign({}, fl, { st: Object.assign({}, fl.st || {}) }) : { id: 'f' + M.uid(), label: '', text: '', st: {} };
    openModal((m) => {
      const txt = h('input', { class: 'inp', value: d.text, placeholder: '例如 PESO: {毛重} KG', onInput: (e) => (d.text = e.target.value) });
      add(m,
        h('div', { class: 'modal-h' }, h('span', { class: 'title' }, isNew ? '新建字段行' : isBuiltin ? '编辑内置字段行' : '编辑字段行'), null),
        isBuiltin ? h('span', { class: 'cap' }, `默认：${d.orig.text}`) : null,
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '名称（列表里显示）'), h('input', { class: 'inp', value: d.label, placeholder: '例如 PESO', onInput: (e) => (d.label = e.target.value) })),
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '整行内容'), txt),
        h('div', { class: 'chips' }, M.tokensFor(curSpec()).map((t) => h('button', { class: 'chip', type: 'button', onPointerdown: (e) => e.preventDefault(), onClick: () => {
          const s = txt.selectionStart ?? txt.value.length, en = txt.selectionEnd ?? s;
          txt.value = txt.value.slice(0, s) + t + txt.value.slice(en); d.text = txt.value; txt.focus(); txt.setSelectionRange(s + t.length, s + t.length);
        } }, t))),
        null,
        flStyleEditor(d.st),
        h('div', { class: 'row', style: 'justify-content:space-between' },
          isNew ? h('span') : isBuiltin ? h('div', { class: 'row' },
            h('button', { class: 'btn btn-danger', type: 'button', onClick: async () => { await setFlOverride(d.key, { hidden: true }); closeModal(); renderLeft(); toast(`已隐藏“${d.label}”，可在模块列表底部“已隐藏”里找回`); } }, '隐藏'),
            d.modified ? h('button', { class: 'btn', type: 'button', onClick: async () => { await setFlOverride(d.key, null); closeModal(); renderLeft(); toast('已恢复默认'); } }, '恢复默认') : null)
          : h('button', { class: 'btn btn-danger', type: 'button', onClick: async () => {
            if (!confirm(`删除字段行“${d.label || d.text}”？已经放进唛头的文字不受影响。`)) return;
            await Store.putSettings({ fieldLines: ((Store.data.settings || {}).fieldLines || []).filter((x) => x.id !== d.id) }); closeModal(); renderLeft();
          } }, '删除'),
          h('div', { class: 'row' },
            h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'),
            h('button', { class: 'btn btn-primary', type: 'button', onClick: async () => {
              d.text = d.text.trim(); if (!d.text) { toast('请填写整行内容。'); return; }
              d.label = d.label.trim() || d.text.split(/[:：{]/)[0].trim() || d.text;
              if (isBuiltin) {
                const st = flStyle(d), same = d.label === d.orig.label && d.text === d.orig.text && JSON.stringify(st) === JSON.stringify(flStyle(d.orig));
                await setFlOverride(d.key, same ? null : { label: d.label, text: d.text, st }); closeModal(); renderLeft();
                toast(Store.online ? `已保存字段行：${d.label}` : '已暂存到本机，连上软路由后自动同步');
                return;
              }
              const list = ((Store.data.settings || {}).fieldLines || []).filter((x) => x.id !== d.id);
              const old = ((Store.data.settings || {}).fieldLines || []).findIndex((x) => x.id === d.id);
              const item = { id: d.id, label: d.label, text: d.text, st: flStyle(d) };
              if (old >= 0) list.splice(old, 0, item); else list.unshift(item);
              await Store.putSettings({ fieldLines: list }); closeModal(); renderLeft();
              toast(Store.online ? `已保存字段行：${d.label}` : '已暂存到本机，连上软路由后自动同步');
            } }, '保存')))
      );
    });
  }
  function renderFieldLines() {
    const ctx = renderCtx(0);
    const list = h('div', { class: 'fl-list' });
    allFieldLines().forEach((fl) => {
      const row = h('div', { class: 'fl-row', role: 'button', tabindex: '0', draggable: 'true', title: fl.text,
        onPointerdown: () => { S.flCaret = captureCaret(); },
        onClick: (e) => { if (e.target.closest('.fl-edit')) return; addFieldLine(fl, { forceNew: e.altKey, caret: S.flCaret }); S.flCaret = null; },
        onKeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addFieldLine(fl, { forceNew: e.altKey }); } } },
        h('span', { class: 'fl-label' }, fl.label),
        h('span', { class: 'fl-prev' }, M.resolve(fl.text, ctx)),
        fl.modified ? h('span', { class: 'mod-tag', title: '内置字段行，已按你的习惯修改' }, '已改') : null,
        h('button', { class: 'btn btn-sm btn-ghost btn-icon fl-edit', type: 'button', title: '编辑这个字段行', onClick: () => openFieldLineModal(fl) }, ic('edit')));
      row.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/x-field', JSON.stringify({ label: fl.label, text: fl.text, st: fl.st })); });
      makeSortable(row, 'fl', flKey(fl), 'fl', 'y', async (from, to, after) => {
        await Store.putSettings({ fieldOrder: moveInList(allFieldLines().map(flKey), from, to, after) }); renderLeft();
      });
      list.appendChild(row);
    });
    return h('div', { class: 'mod-cat' },
      list);
  }

  // ---------- 列表项的统一操作：每一项右边一个 ⋯，里面是这一项能做的事（文件、箱规、模块、各个面都一样） ----------
  function moreBtn(items, label) {
    return h('button', { class: 'btn btn-sm btn-ghost btn-icon more-btn', type: 'button', title: label || '更多操作', 'aria-label': label || '更多操作', 'aria-haspopup': 'menu',
      onClick: (e) => { e.stopPropagation(); popMenu(e.currentTarget, items()); } }, '⋯');
  }
  // 原地改名：名字变成输入框，Enter / 点别处保存，Esc 取消
  function inlineRename(span, cur, save) {
    if (!span) return;
    const inp = h('input', { class: 'inp inp-sm rename-inp', value: cur || '', 'aria-label': '新名字' });
    let done = false;
    const dragHost = span.closest('[draggable="true"]');
    if (dragHost) dragHost.draggable = false;
    const finish = async (ok) => {
      if (done) return; done = true;
      if (dragHost) dragHost.draggable = true;
      const v = inp.value.trim();
      if (ok && v && v !== cur) await save(v); else inp.replaceWith(span);
    };
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); finish(true); } else if (e.key === 'Escape') { e.preventDefault(); finish(false); } });
    inp.addEventListener('blur', () => finish(true));
    ['click', 'pointerdown', 'dblclick'].forEach((t) => inp.addEventListener(t, (e) => e.stopPropagation()));
    ['mousedown', 'dragstart'].forEach((t) => inp.addEventListener(t, (e) => e.stopPropagation()));
    span.replaceWith(inp); inp.focus(); inp.select();
  }
  function renameModule(lm, span) {
    inlineRename(span, lm.title, async (title) => {
      const rec = lm.builtin
        ? { id: lm.id, builtinKey: lm.base.cat + ':' + lm.base.title, title, cat: lm.cat, els: lm.els ? M.clone(lm.els) : lm.base.make() }
        : Object.assign(M.clone((Store.data.modules || {})[lm.id]), { title });
      await Store.put('modules', rec); modCache = null; renderLeft(); toast(`已改名：${title}`);
    });
  }
  async function duplicateModule(lm) {
    const src = (Store.data.modules || {})[lm.id];
    await Store.put('modules', Object.assign(M.clone(src), { id: 'm' + M.uid(), title: copyName(src.title), createdAt: Date.now() }));
    modCache = null; renderLeft(); toast('已复制');
  }
  // ---------- 元素：唛头的基本构件，每种一个入口 ----------
  function insertElement(def, at) {
    if (def.pick && !at) { pickImage(); return; } // 图片 / Logo：直接选文件（SVG 会变成可改颜色的矢量图）
    if (def.k === 'text') {
      if (S.mode !== 'design') setMode('design');
      if (at) {
        if (S.editingId) endEdit();
        finishCreate({ tool: 'text', sx: at.x, sy: at.y });
      } else {
        setTool('text');
        stage.focus({ preventScroll: true });
      }
      return;
    }
    insertModule({ make: def.make }, at);
  }
  function renderElements() {
    const grid = h('div', { class: 'el-grid' });
    M.ELEMENTS.forEach((d) => {
      const b = h('button', { class: 'el-tile', type: 'button', draggable: 'true', 'data-tip': d.note ? `${d.t}：${d.note}` : d.s ? d.t : null, 'aria-label': d.t, onClick: () => insertElement(d) }, ic(d.icon), h('span', null, d.s || d.t));
      b.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/x-element', d.k); hideTip(); });
      grid.appendChild(b);
    });
    return h('div', { class: 'mod-cat' },
      grid);
  }
  // ---------- 模块库：内置 + 自定义，内置的也能改 ----------
  const MOD_CATS = [['mine', '我的模块'], ['block', '组合块'], ['symbol', '包装标志']];
  const modCat = (c) => (MOD_CATS.some((x) => x[0] === c) ? c : 'mine'); // 旧版分类（图形、基础）里自建的模块归到“我的模块”
  const builtinId = (mod) => 'b-' + hashKey(mod.cat + ':' + mod.title);
  function libraryModules(includeHidden) {
    const saved = Store.data.modules || {}, out = [];
    M.MODULES.forEach((mod) => {
      if (mod.cat === 'field') return;
      const id = builtinId(mod), ov = saved[id];
      if (ov?.removed) return;
      if (ov && ov.hidden && !includeHidden) return;
      if (ov && !ov.hidden && !ov.factory) out.push({ id, builtin: true, modified: true, title: ov.title, cat: modCat(ov.cat || mod.cat), els: ov.els, base: mod });
      else out.push({ id, builtin: true, hidden: !!(ov && ov.hidden), title: mod.title, cat: mod.cat, els: null, base: mod });
    });
    Object.values(saved).filter((m) => !m.builtinKey).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      .forEach((m) => out.push({ id: m.id, custom: true, title: m.title, cat: modCat(m.cat), els: m.els }));
    return out;
  }
  const modEls = (lm) => (lm.els ? M.clone(lm.els) : lm.base.make());
  function normalizeEls(els) {
    const u = M.unionBox(els);
    return M.clone(els).map((e) => { e.x = M.r2(e.x - u.x); e.y = M.r2(e.y - u.y); delete e.id; return e; });
  }
  function moduleBlocked() {
    if (!S.moduleEdit) return false;
    toast('正在编辑模块：先点“保存模块”或“取消”。');
    return true;
  }
  function enterModuleEdit(lm) {
    if (S.moduleEdit) return;
    finishTableCellEdit();
    if (S.editingId) endEdit();
    if (S.mode !== 'design') setMode('design');
    checkpoint();
    const pad = 6;
    const els = lm ? modEls(lm).map((e) => Object.assign(e, { id: M.uid() })) : [];
    S.moduleEdit = {
      id: lm ? lm.id : null, builtin: !!(lm && lm.builtin), base: lm && lm.base, title: lm ? lm.title : '', cat: lm ? lm.cat : 'mine',
      prev: { doc: S.doc, sel: S.sel, undo: H.undo, redo: H.redo, lastSnap, savedSnap: S.savedSnap },
    };
    S.doc = normDoc({ id: '__module__', name: '', mark: { w: 60, h: 40, border: { on: false, width: 0.6, radius: 0 }, safe: 0 }, els, lay: S.moduleEdit.prev.doc.lay });
    S.sel = []; H.undo = []; H.redo = [];
    // 先渲染一遍量出文字大小，再把内容放到画板中间、画板大小贴合内容
    renderCanvas();
    if (els.length) {
      const u = M.unionBox(els);
      els.forEach((e) => { e.x = M.r2(e.x - u.x + pad); e.y = M.r2(e.y - u.y + pad); });
      S.doc.mark.w = Math.max(20, Math.ceil(u.w + pad * 2)); S.doc.mark.h = Math.max(15, Math.ceil(u.h + pad * 2));
    }
    lastSnap = snap(); S.savedSnap = lastSnap;
    S.leftTab = 'modules';
    renderAll(); requestAnimationFrame(fitZoom);
  }
  function exitModuleEdit() {
    if (S.editingId) { S.editingId = null; }
    const p = S.moduleEdit.prev, returnHome = S.moduleEdit.returnHome;
    S.doc = p.doc; S.sel = p.sel; H.undo = p.undo; H.redo = p.redo; lastSnap = p.lastSnap; S.savedSnap = p.savedSnap;
    S.moduleEdit = null; modCache = null;
    if (returnHome) setHomeScreen(true);
    renderAll(); requestAnimationFrame(fitZoom);
  }
  async function saveModuleEdit(asNew) {
    if (S.editingId) endEdit();
    if (S.moduleEdit.kind === 'starter') return saveStarterEdit(asNew);
    const me = S.moduleEdit, title = (me.title || '').trim();
    if (!title) { toast('请先给模块起个名字。'); const n = $('#mod-name'); if (n) n.focus(); return; }
    if (!S.doc.els.length) { toast('模块里还没有内容，从左边加一些进来。'); return; }
    const els = normalizeEls(S.doc.els);
    let rec;
    if (me.builtin && !asNew) rec = { id: me.id, builtinKey: me.base.cat + ':' + me.base.title, title, cat: me.cat, els };
    else {
      const old = !asNew && me.id ? (Store.data.modules || {})[me.id] : null;
      rec = { id: old ? me.id : 'm' + M.uid(), title, cat: me.cat, els, createdAt: old ? old.createdAt : Date.now() };
    }
    await Store.put('modules', rec);
    exitModuleEdit();
    toast(Store.online ? `已保存模块：${title}` : '已暂存到本机，连上软路由后自动同步');
  }
  function renderModBanner() {
    const b = $('#mod-banner');
    b.innerHTML = '';
    b.classList.toggle('hidden', !S.moduleEdit);
    document.body.classList.toggle('module-editing', !!S.moduleEdit);
    $('#file-name').disabled = !!S.moduleEdit;
    if (!S.moduleEdit) return;
    const me = S.moduleEdit;
    if (me.kind === 'starter') {
      add(b,
        h('span', { class: 'mod-badge' }, me.id ? (me.builtin ? '编辑内置模板' : '编辑模板') : '新建模板'),
        h('input', { id: 'mod-name', class: 'inp inp-sm', style: 'width:200px', placeholder: '模板名称', value: me.title, 'aria-label': '模板名称', onInput: (e) => (me.title = e.target.value) }),
        
        h('div', { class: 'spacer' }),
        h('button', { class: 'btn', type: 'button', onClick: () => { if (dirty() && !confirm('放弃对这个模板的修改？')) return; exitModuleEdit(); openNewModal(); } }, '取消'),
        me.id ? h('button', { class: 'btn', type: 'button', onClick: () => saveModuleEdit(true) }, '另存为新模板') : null,
        h('button', { class: 'btn btn-primary', type: 'button', onClick: () => saveModuleEdit(false) }, '保存模板'));
      return;
    }
    add(b,
      h('span', { class: 'mod-badge' }, me.id ? (me.builtin ? '编辑内置模块' : '编辑模块') : '新建模块'),
      h('input', { id: 'mod-name', class: 'inp inp-sm', style: 'width:180px', placeholder: '模块名称', value: me.title, 'aria-label': '模块名称', onInput: (e) => (me.title = e.target.value) }),
      h('select', { class: 'inp inp-sm', style: 'width:120px', 'aria-label': '模块分类', onChange: (e) => (me.cat = e.target.value) }, MOD_CATS.map((c) => h('option', { value: c[0], selected: me.cat === c[0] }, c[1]))),
      
      h('div', { class: 'spacer' }),
      h('button', { class: 'btn', type: 'button', onClick: () => { if (dirty() && !confirm('放弃对这个模块的修改？')) return; exitModuleEdit(); } }, '取消'),
      me.id ? h('button', { class: 'btn', type: 'button', onClick: () => saveModuleEdit(true) }, '另存为新模块') : null,
      h('button', { class: 'btn btn-primary', type: 'button', onClick: () => saveModuleEdit(false) }, '保存模块'));
  }
  function openSaveAsModule(els) {
    const d = { title: '', cat: 'mine' };
    openModal((m) => {
      const prev = h('div', { class: 'mod-prev', style: 'height:110px' });
      add(m,
        h('div', { class: 'modal-h' }, h('span', { class: 'title' }, `把选中的 ${els.length} 个元素存为模块`), null),
        prev,
        h('div', { class: 'grid2' },
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, '模块名称'), h('input', { class: 'inp', placeholder: '例如 客户A 侧唛', onInput: (e) => (d.title = e.target.value) })),
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, '放在哪一类'), h('select', { class: 'inp', onChange: (e) => (d.cat = e.target.value) }, MOD_CATS.map((c) => h('option', { value: c[0] }, c[1]))))),
        null,
        h('div', { class: 'row', style: 'justify-content:flex-end' },
          h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'),
          h('button', { class: 'btn btn-primary', type: 'button', onClick: async () => {
            const title = d.title.trim(); if (!title) { toast('请填写模块名称。'); return; }
            await Store.put('modules', { id: 'm' + M.uid(), title, cat: d.cat, els: normalizeEls(els), createdAt: Date.now() });
            closeModal(); modCache = null; S.leftTab = 'modules'; renderLeft(); toast(`已存为模块：${title}`);
          } }, '保存模块')));
      requestAnimationFrame(() => prev.appendChild(modulePreview(els, prev.clientWidth || 480, 110)));
    });
  }
  async function deleteLibraryItem(coll, entry, refresh) {
    let builtin;
    if (entry.builtin) {
      const isModule = coll === 'modules';
      builtin = entry.modified ? Store.data[coll][entry.id] : {
        id: entry.id, builtinKey: isModule ? `${entry.base.cat}:${entry.base.title}` : entry.base.title,
        title: entry.title, factory: true, els: entry.base.make(),
        ...(isModule ? { cat: entry.cat } : { mark: entry.mark }),
      };
    }
    await Store.del(coll, entry.id, builtin);
    refresh();
    toast(`已移到回收站：${entry.title}`);
  }
  async function resetBuiltinModule(lm) {
    // 去掉覆盖记录，回到内置样子（不进回收站）
    delete Store.data.modules[lm.id];
    Store.pending = Store.pending.filter((p) => !(p.coll === 'modules' && (p.obj ? p.obj.id : p.id) === lm.id));
    Store.pending.push({ op: 'del', coll: 'modules', id: lm.id });
    Store.cache(); await Store.trySync();
    if (Store.data.trash && Store.data.trash.modules) delete Store.data.trash.modules[lm.id];
    modCache = null; renderLeft(); toast(`“${lm.base.title}”已恢复默认`);
  }

  // ---------- 新建唛头的模板：内置 + 自建 ----------
  const starterId = (st) => 's-' + hashKey('starter:' + st.title);
  function libraryStarters(includeHidden) {
    const saved = Store.data.starters || {}, out = [];
    let blankOne = null;
    M.STARTERS.forEach((st) => {
      const id = starterId(st), ov = saved[id];
      if (ov?.removed) return;
      if (ov && ov.hidden && !includeHidden) return;
      const entry = ov && !ov.hidden && !ov.factory
        ? { id, builtin: true, modified: true, title: ov.title, mark: ov.mark, els: ov.els, base: st }
        : { id, builtin: true, hidden: !!ov?.hidden, blank: !!st.blank, title: st.title, mark: st.mark, els: null, base: st };
      if (st.blank) blankOne = entry;
      else out.push(entry);
    });
    Object.values(saved).filter((x) => !x.builtinKey).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      .forEach((x) => out.push({ id: x.id, custom: true, title: x.title, mark: x.mark, els: x.els }));
    if (blankOne) out.push(blankOne);
    return out;
  }
  const starterEls = (ls) => (ls.els ? M.clone(ls.els) : ls.base.make());
  const asStarter = (ls) => ({ title: ls.title, mark: ls.mark, blank: !!ls.blank, make: () => starterEls(ls) });
  // ls：要改的模板（null = 新建）；src：拿哪个唛头当起点（“把当前唛头存为模板”）
  function enterStarterEdit(ls, src) {
    if (S.moduleEdit) return;
    if (S.editingId) endEdit();
    if (S.mode !== 'design') setMode('design');
    checkpoint();
    const c = cfg().mark, base = { border: { on: !!c.border, width: c.bw || 0.6, radius: 0 }, safe: c.safe };
    const mark = src ? M.clone(src.mark) : Object.assign(base, M.clone(ls && !ls.blank ? ls.mark : { w: c.w, h: c.h }));
    const els = (src ? M.clone(src.els) : ls ? starterEls(ls) : []).map((e) => Object.assign(e, { id: M.uid() }));
    S.moduleEdit = {
      kind: 'starter', id: ls ? ls.id : null, builtin: !!(ls && ls.builtin), base: ls && ls.base,
      title: ls ? ls.title : src && ![UNTITLED, '未命名唛头'].includes(src.name) ? src.name || '' : '',
      prev: { doc: S.doc, sel: S.sel, undo: H.undo, redo: H.redo, lastSnap, savedSnap: S.savedSnap },
    };
    S.doc = normDoc({ id: '__starter__', name: '', mark, els, lay: S.moduleEdit.prev.doc.lay });
    S.sel = []; H.undo = []; H.redo = [];
    lastSnap = snap(); S.savedSnap = lastSnap;
    renderAll(); requestAnimationFrame(fitZoom);
  }
  async function saveStarterEdit(asNew) {
    const me = S.moduleEdit, title = (me.title || '').trim();
    if (!title) { toast('请先给模板起个名字。'); const n = $('#mod-name'); if (n) n.focus(); return; }
    const els = M.clone(S.doc.els).map((e) => { delete e.id; return e; });
    const mark = { w: S.doc.mark.w, h: S.doc.mark.h, border: M.clone(S.doc.mark.border), safe: S.doc.mark.safe };
    let rec;
    if (me.builtin && !asNew) rec = { id: me.id, builtinKey: me.base.title, title, mark, els };
    else {
      const old = !asNew && me.id ? (Store.data.starters || {})[me.id] : null;
      rec = { id: old ? me.id : 'st' + M.uid(), title, mark, els, createdAt: old ? old.createdAt : Date.now() };
    }
    await Store.put('starters', rec);
    exitModuleEdit();
    toast(Store.online ? `已保存模板：${title}` : '已暂存到本机，连上软路由后自动同步');
    openNewModal();
  }
  async function resetBuiltinStarter(ls) {
    // 去掉覆盖记录，回到内置样子（不进回收站）
    delete Store.data.starters[ls.id];
    Store.pending = Store.pending.filter((p) => !(p.coll === 'starters' && (p.obj ? p.obj.id : p.id) === ls.id));
    Store.pending.push({ op: 'del', coll: 'starters', id: ls.id });
    Store.cache(); await Store.trySync();
    if (Store.data.trash && Store.data.trash.starters) delete Store.data.trash.starters[ls.id];
  }

  function deleteSel() {
    if (!S.sel.length) return;
    S.doc.els = S.doc.els.filter((e) => !S.sel.includes(e.id));
    S.sel = []; commitRender();
  }
  function duplicateSel(off) {
    const els = selEls(); if (!els.length) return;
    const copies = regroup(els.map((e) => Object.assign(M.clone(e), { id: M.uid(), x: e.x + off, y: e.y + off })));
    S.doc.els.push(...copies); S.sel = copies.map((e) => e.id);
    if (off) commitRender(); else renderCanvas();
  }
  function copySel() { const els = selEls(); if (els.length) { S.clip = M.clone(els); toast(`已复制 ${els.length} 个元素`); } }
  function paste() {
    if (!S.clip) return;
    const copies = regroup(S.clip.map((e) => Object.assign(M.clone(e), { id: M.uid(), x: e.x + 3, y: e.y + 3 })), true);
    S.clip = M.clone(copies);
    S.doc.els.push(...copies); S.sel = copies.map((e) => e.id); commitRender();
  }
  function nudge(dx, dy) { const els = selEls().filter((e) => !e.locked); if (!els.length) return; els.forEach((e) => { e.x = M.r2(e.x + dx); e.y = M.r2(e.y + dy); }); renderCanvas(); refreshBinds(); checkpointSoon(); }
  function reorder(dir) {
    // dir: 1 上移一层, -1 下移, 2 置顶, -2 置底
    const ids = S.sel; if (!ids.length) return;
    let a = S.doc.els.slice();
    if (dir === 2 || dir === -2) { const pick = a.filter((e) => ids.includes(e.id)); a = a.filter((e) => !ids.includes(e.id)); a = dir === 2 ? a.concat(pick) : pick.concat(a); }
    else {
      const idx = a.map((e, i) => (ids.includes(e.id) ? i : -1)).filter((i) => i >= 0);
      if (dir > 0) for (let k = idx.length - 1; k >= 0; k--) { const i = idx[k]; if (i < a.length - 1 && !ids.includes(a[i + 1].id)) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
      else for (const i of idx) if (i > 0 && !ids.includes(a[i - 1].id)) [a[i], a[i - 1]] = [a[i - 1], a[i]];
    }
    S.doc.els = a; commitRender();
  }
  function align(kind) {
    const units = selUnits(); if (!units.length) return;
    const mk = S.doc.mark;
    const ref = units.length === 1 || S.alignToMark ? { x: 0, y: 0, w: mk.w, h: mk.h } : M.unionBox(units.flat());
    units.forEach((un) => {
      const b = M.unionBox(un);
      let dx = 0, dy = 0;
      if (kind === 'l') dx = ref.x - b.x;
      if (kind === 'ch') dx = ref.x + ref.w / 2 - (b.x + b.w / 2);
      if (kind === 'r') dx = ref.x + ref.w - (b.x + b.w);
      if (kind === 't') dy = ref.y - b.y;
      if (kind === 'cv') dy = ref.y + ref.h / 2 - (b.y + b.h / 2);
      if (kind === 'b') dy = ref.y + ref.h - (b.y + b.h);
      un.forEach((e) => { e.x = M.r2(e.x + dx); e.y = M.r2(e.y + dy); });
    });
    commitRender();
  }
  function distribute(axis) {
    const units = selUnits();
    if (units.length < 3) { toast('至少选中 3 个元素（或组）才能等距分布。'); return; }
    const P = axis === 'h' ? 'x' : 'y', D = axis === 'h' ? 'w' : 'h';
    const items = units.map((un) => ({ un, b: M.unionBox(un) })).sort((a, b) => a.b[P] - b.b[P]);
    const start = items[0].b[P], end = Math.max(...items.map((i) => i.b[P] + i.b[D]));
    const gap = (end - start - items.reduce((s, i) => s + i.b[D], 0)) / (items.length - 1);
    let cur = start;
    items.forEach((i) => { const d = cur - i.b[P]; i.un.forEach((e) => { e[P] = M.r2(e[P] + d); }); cur += i.b[D] + gap; });
    commitRender();
  }
  function rotateSel(deg) { selEls().forEach((e) => { e.rot = (((e.rot || 0) + deg) % 360 + 360) % 360; }); commitRender(); }

  function swapMark(rotateContent) {
    const mk = S.doc.mark, W = mk.w, Hh = mk.h;
    if (rotateContent) {
      S.doc.els.forEach((e) => {
        const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
        const ncx = Hh - cy, ncy = cx;
        e.x = M.r2(ncx - e.w / 2); e.y = M.r2(ncy - e.h / 2); e.rot = (((e.rot || 0) + 90) % 360);
      });
    }
    mk.w = Hh; mk.h = W;
    fitZoom(); commitRender();
  }

  // ---------------- 图片：导入（选择 / 拖进来 / 粘贴）----------------
  const IMG_MAX = 2000;
  const isRaster = (f) => f && /^image\//.test(f.type) && f.type !== 'image/svg+xml';
  const isSvgFile = (f) => f && (f.type === 'image/svg+xml' || /\.svg$/i.test(f.name || ''));
  const loadImg = (src) => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('图片打不开')); i.src = src; });
  // 读成 dataURL：太大的缩到 2000 像素以内；JPG 存成 JPG（小），其他存 PNG（保留透明）
  async function readImageFile(f) {
    const url = await new Promise((ok, bad) => { const rd = new FileReader(); rd.onload = () => ok(rd.result); rd.onerror = () => bad(new Error('读不了这个文件')); rd.readAsDataURL(f); });
    if (isSvgFile(f)) { const im = await loadImg(url).catch(() => null); return { src: url, nw: (im && im.naturalWidth) || 100, nh: (im && im.naturalHeight) || 100 }; }
    const im = await loadImg(url);
    const s = Math.min(1, IMG_MAX / Math.max(im.naturalWidth, im.naturalHeight));
    if (s === 1 && f.size < 1.5e6) return { src: url, nw: im.naturalWidth, nh: im.naturalHeight };
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const jpg = /jpe?g/i.test(f.type);
    return { src: c.toDataURL(jpg ? 'image/jpeg' : 'image/png', 0.92), nw: c.width, nh: c.height };
  }
  // 新图片默认大小：宽不超过唛头的 40%，高不超过 50%
  function imgBox(nw, nh, mk) {
    const ar = nw / nh;
    let w = Math.min(mk.w * 0.4, 40), hh = w / ar;
    if (hh > mk.h * 0.5) { hh = mk.h * 0.5; w = hh * ar; }
    return { w: M.r1(w), h: M.r1(hh) };
  }
  function setImageSrc(el, r) {
    el.src = r.src; el.ar = r.nw / r.nh; delete el.crop;
    // 换图时保持框的宽度，高度按新图片比例
    el.h = M.r1(el.w / el.ar);
  }
  function imageDestinationIsCurrent(doc, board) {
    if (!S.home && S.doc === doc && curBoard(doc) === board) return true;
    toast('画板已切换，请回到原画板重新导入。');
    return false;
  }
  // files：拖进来 / 粘贴 / 选择的文件；target：放到某个图片框上就替换它
  async function importImageFiles(files, at, target) {
    const list = Array.from(files || []);
    const raster = list.filter(isRaster), svgs = list.filter(isSvgFile);
    if (!raster.length && !svgs.length) { toast('只能放图片：PNG、JPG、WEBP、GIF 或 SVG。'); return; }
    if (S.mode !== 'design') setMode('design');
    if (S.editingId) endEdit();
    const doc = S.doc, board = curBoard(doc), mk = board.mark;
    if (target && target.type === 'image' && list.length === 1) {
      try {
        const image = await readImageFile(list[0]);
        if (!imageDestinationIsCurrent(doc, board) || getEl(target.id) !== target) return;
        setImageSrc(target, image); S.sel = [target.id]; commitRender(); toast('已替换图片');
      } catch (e) { toast(e.message); }
      return;
    }
    const made = [];
    for (const f of raster) {
      try { const r = await readImageFile(f); const b = imgBox(r.nw, r.nh, mk); made.push({ type: 'image', id: M.uid(), x: 0, y: 0, w: b.w, h: b.h, rot: 0, src: r.src, ar: r.nw / r.nh, name: (f.name || '').replace(/\.[^.]+$/, '') || '图片' }); }
      catch (e) { toast(`${f.name || '图片'}：${e.message}`); }
    }
    if (!imageDestinationIsCurrent(doc, board)) return;
    let cx = at ? at.x : mk.w / 2, cy = at ? at.y : mk.h / 2;
    made.forEach((e, i) => { e.x = M.r2(cx - e.w / 2 + i * 4); e.y = M.r2(cy - e.h / 2 + i * 4); });
    if (made.length) { S.doc.els.push(...made); S.enteredGroup = null; S.sel = made.map((e) => e.id); commitRender(); }
    // SVG 照旧导入成可改颜色的矢量图形
    if (svgs.length) await importSvgFiles(svgs, at ? { x: cx + made.length * 4, y: cy + made.length * 4 } : null);
    else if (made.length) toast(made.length > 1 ? `已放入 ${made.length} 张图片` : '已放入图片。双击可以裁切，右栏可以调亮度、对比度、转黑白。');
  }
  function pickImage(el) {
    const inp = $('#file-input');
    inp.value = '';
    inp.multiple = !el;
    inp.onchange = () => { if (inp.files.length) importImageFiles(inp.files, null, el || null); };
    inp.click();
  }
  // 旧图片没有记录原始比例：读一次图片补上
  const arWait = new Set();
  function ensureAr(el, cb) {
    if (el.ar || !el.src) { if (cb) cb(); return; }
    if (arWait.has(el.id)) return;
    arWait.add(el.id);
    loadImg(el.src).then((im) => { el.ar = im.naturalWidth / im.naturalHeight; arWait.delete(el.id); if (cb) cb(); }).catch(() => arWait.delete(el.id));
  }

  // ---------------- 图片裁切（和 Figma 一样：框是看得见的范围，图片可以在框后面移动、缩放）----------------
  // 整张图片在唛头上的位置
  function cropFull(el) {
    const c = el.crop || { x: 0, y: 0, w: 1, h: 1 };
    const W = el.w / c.w, H = el.h / c.h;
    return { x: el.x - c.x * W, y: el.y - c.y * H, w: W, h: H };
  }
  function setCrop(el, B, F) {
    el.x = M.r2(B.x); el.y = M.r2(B.y); el.w = M.r2(B.w); el.h = M.r2(B.h);
    const c = { x: (B.x - F.x) / F.w, y: (B.y - F.y) / F.h, w: B.w / F.w, h: B.h / F.h };
    if (Math.abs(c.x) < 1e-4 && Math.abs(c.y) < 1e-4 && Math.abs(c.w - 1) < 1e-4 && Math.abs(c.h - 1) < 1e-4) delete el.crop;
    else el.crop = { x: +c.x.toFixed(5), y: +c.y.toFixed(5), w: +c.w.toFixed(5), h: +c.h.toFixed(5) };
  }
  function enterCrop(el) {
    if (!el || el.type !== 'image') return;
    if (!el.src) { pickImage(el); return; }
    if (el.rot) { toast('旋转过的图片先把旋转改回 0° 再裁切。'); return; }
    if (S.editingId) endEdit();
    ensureAr(el, () => {
      // 没裁切过的图片是“完整显示在框里”：先把框收成图片实际占的范围
      if (!el.crop) {
        const ar = el.ar || el.w / el.h, bw = Math.min(el.w, el.h * ar), bh = bw / ar;
        el.x = M.r2(el.x + (el.w - bw) / 2); el.y = M.r2(el.y + (el.h - bh) / 2); el.w = M.r2(bw); el.h = M.r2(bh);
      }
      S.cropId = el.id; S.sel = [el.id];
      renderCanvas(); renderRight(); renderStatus();
    });
  }
  function exitCrop() {
    if (!S.cropId) return;
    S.cropId = null;
    renderCanvas(); renderRight(); renderStatus(); checkpoint();
  }
  function resetCrop(el) {
    if (!el.crop) return;
    const F = cropFull(el); delete el.crop;
    el.x = M.r2(F.x); el.y = M.r2(F.y); el.w = M.r2(F.w); el.h = M.r2(F.h);
    commitRender();
  }
  function startCropDrag(e, el, kind, dir) {
    e.stopPropagation(); e.preventDefault();
    const p = toMM(e);
    S.drag = { type: 'crop', kind, dir, id: el.id, sx: p.x, sy: p.y, B: { x: el.x, y: el.y, w: el.w, h: el.h }, F: cropFull(el) };
    capture(e);
  }
  function doCropDrag(e, p) {
    const d = S.drag, el = getEl(d.id); if (!el) return;
    const gx = p.x - d.sx, gy = p.y - d.sy, F0 = d.F, B0 = d.B, MIN = 1;
    let B = Object.assign({}, B0), F = Object.assign({}, F0);
    if (d.kind === 'box') {
      // 拖框边：改看得见的范围，不能超出图片
      const [dx, dy] = d.dir;
      if (dx < 0) { const nx = Math.max(F.x, Math.min(B0.x + B0.w - MIN, B0.x + gx)); B.w = B0.x + B0.w - nx; B.x = nx; }
      if (dx > 0) B.w = Math.max(MIN, Math.min(F.x + F.w - B0.x, B0.w + gx));
      if (dy < 0) { const ny = Math.max(F.y, Math.min(B0.y + B0.h - MIN, B0.y + gy)); B.h = B0.y + B0.h - ny; B.y = ny; }
      if (dy > 0) B.h = Math.max(MIN, Math.min(F.y + F.h - B0.y, B0.h + gy));
    } else if (d.kind === 'pan') {
      // 拖图片：框不动，图片在后面移动，框不能露出图片外面
      F.x = Math.min(B.x, Math.max(B.x + B.w - F.w, F0.x + gx));
      F.y = Math.min(B.y, Math.max(B.y + B.h - F.h, F0.y + gy));
    } else if (d.kind === 'img') {
      // 拖图片外圈的角：以对角为基准等比缩放图片，至少要盖住框
      const [dx, dy] = d.dir;
      const ax = dx < 0 ? F0.x + F0.w : F0.x, ay = dy < 0 ? F0.y + F0.h : F0.y;
      let f = Math.max((F0.w + dx * gx) / F0.w, (F0.h + dy * gy) / F0.h);
      const need = Math.max(
        dx < 0 ? (ax - B.x) / F0.w : (B.x + B.w - ax) / F0.w,
        dy < 0 ? (ay - B.y) / F0.h : (B.y + B.h - ay) / F0.h);
      f = Math.max(f, need, 0.01);
      F.w = F0.w * f; F.h = F0.h * f;
      F.x = dx < 0 ? ax - F.w : ax; F.y = dy < 0 ? ay - F.h : ay;
    }
    setCrop(el, B, F);
    renderCanvas();
  }

  // ---------------- 工具栏 / 状态栏 ----------------
  function renderToolbar() {
    const tb = $('#toolbar');
    const activeControl = tb.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null;
    tb.innerHTML = '';
    if (S.mode === 'design') {
      const n = S.sel.length;
      add(tb, 
        iconBtn('undo', '撤销（⌘Z）', undo), iconBtn('redo', '重做（⇧⌘Z）', redo),
        h('span', { class: 'vsep' }),
        h('button', { class: 'btn btn-icon' + (S.scaleMode ? ' btn-on' : ''), type: 'button', title: '等比缩放（K）：拖把手时字号、线宽一起缩放', 'aria-label': '等比缩放', 'aria-pressed': String(!!S.scaleMode), onClick: () => setScaleMode(!S.scaleMode) }, ic('scale')),
        h('span', { class: 'vsep' }),
        h('button', { class: 'btn btn-icon' + (Grid.on ? ' btn-on' : ''), type: 'button', title: `网格（⌘'）：${Grid.on ? '点击关闭' : '点击开启'}`, 'aria-label': '网格', 'aria-pressed': String(Grid.on), onClick: () => setGrid({ on: !Grid.on }) }, ic('grid')),
        h('button', { class: 'btn btn-icon' + (Grid.rulers !== false ? ' btn-on' : ''), type: 'button', 'data-tip': `标尺和参考线（⇧R）：从标尺往画布拖出参考线`, 'aria-label': '标尺', 'aria-pressed': String(Grid.rulers !== false), onClick: () => setGrid({ rulers: Grid.rulers === false }) }, ic('ruler')),
        // 网格按钮放在左边一组的末尾，间距、吸附出现在它右边：开关网格时网格按钮自己不动
        Grid.on ? h('select', { class: 'inp inp-sm grid-spacing', title: '网格间距', 'aria-label': '网格间距', onChange: (e) => setGrid({ size: +e.target.value }) },
          (GRID_SIZES.includes(Grid.size) ? GRID_SIZES : GRID_SIZES.concat([Grid.size]).sort((a, b) => a - b)).map((v) => h('option', { value: v, selected: v === Grid.size }, `${v} mm`))) : null,
        Grid.on ? h('button', { class: 'btn btn-sm' + (Grid.snap ? ' btn-on' : ''), type: 'button', title: '拖动、调整大小时吸附到网格（按住 ⌘ 临时不吸附）', 'aria-pressed': String(Grid.snap), onClick: () => setGrid({ snap: !Grid.snap }) }, '吸附') : null,
        h('button', { class: 'btn btn-icon' + (S.showTok ? ' btn-on' : ''), type: 'button', 'aria-label': '显示字段名', title: S.showTok ? '现在显示字段名（如 {尺寸}）。点一下改回显示实际内容' : '现在显示字段的实际内容（虚线下划线的就是字段）。点一下改成显示字段名', 'aria-pressed': String(!!S.showTok), onClick: () => { if (S.editingId) endEdit(); S.showTok = !S.showTok; renderCanvas(); renderToolbar(); renderStatus(); } }, ic('nfield')),
        h('div', { class: 'spacer' }),
        h('span', { class: 'vsep' }),
        h('button', { class: 'btn btn-icon' + (S.autoFit ? ' btn-on' : ''), type: 'button', 'aria-label': '适合窗口', 'aria-pressed': String(!!S.autoFit), 'data-tip': '适合窗口（⇧1）', onClick: () => fitZoom() }, ic('fit')),
        iconBtn('zout', '缩小', () => setZoom(S.zoom / 1.25)),
        h('button', { class: 'btn zoom-btn', type: 'button', 'data-tip': '缩放选项（⇧1 适合窗口，⇧2 缩放到选中）', 'aria-haspopup': 'menu', onClick: (e) => zoomMenu(e.currentTarget) }, Math.round((S.zoom / PXMM) * 100) + '%', h('span', { class: 'caret' })),
        iconBtn('zin', '放大', () => setZoom(S.zoom * 1.25)),
      );
      tb.querySelectorAll('button[title*="对齐"], button[title*="居中"], button[title*="等距"], button[title^="旋转"]').forEach((b) => {
        b.disabled = !n;
        if (!n) b.title = b.title.replace(/（先选中元素）$/, '') + '（先选中元素）';
      });
    } else {
      const plan = computeLayout();
      add(tb, 
        h('span', { class: 'lbl' }, `${plan.paperLabel || '纸张预览'}${plan.per ? ` · 每页 ${plan.per} 格` : ''}`),
        h('div', { class: 'spacer' }),
        iconBtn('zout', '缩小', () => setSheetZoom(S.sheetZoom / 1.2)),
        h('button', { class: 'btn btn-ghost', type: 'button', title: '适合窗口', onClick: fitSheet, style: 'width:58px' }, Math.round(S.sheetZoom * 100) + '%'),
        iconBtn('zin', '放大', () => setSheetZoom(S.sheetZoom * 1.2)),
      );
    }
    if (activeControl) [...tb.querySelectorAll('[aria-label]')].find((node) => node.getAttribute('aria-label') === activeControl)?.focus({ preventScroll: true });
  }
  function renderStatus() {
    const sb = $('#statusbar'), mk = S.doc.mark;
    if (S.mode === 'design') {
      const n = S.sel.length;
      sb.innerHTML = '';
      add(sb, 
        h('span', { class: 'sb-text' }, (S.moduleEdit ? (S.moduleEdit.kind === 'starter' ? `模板画板 ${mk.w} × ${mk.h} mm` : `模块画板 ${mk.w} × ${mk.h} mm`) : `${mk.w} × ${mk.h} mm`) + (n ? ` · 已选 ${n} 个` : '') + (S.cropId ? ' · 裁切：拖框边改范围，拖图片换位置，Enter 完成' : S.editingId ? ' · 编辑文字中，Esc 结束' : '') + (!curSpec() && !S.cropId && !S.editingId ? ' · 未套用箱规' : '')),
        S.scaleMode ? h('span', { class: 'sb-mode' }, '等比缩放：字号、线宽跟着缩放 · K / Esc 退出') : h('button', { class: 'btn btn-sm btn-ghost sb-keys', type: 'button', title: '查看全部快捷键', onClick: () => openSettings('keys') }, '快捷键'),
      );
    } else sb.replaceChildren();
  }

  // ---------------- 左栏 ----------------
  const measureHost = h('div', { style: 'position:absolute;left:-10000px;top:0;height:0;overflow:hidden;visibility:hidden' });
  document.body.appendChild(measureHost);
  function modulePreview(els, boxW, boxH) {
    const tmp = { mark: { w: 1, h: 1 }, els: M.clone(els).map((e) => Object.assign(e, { id: e.id || M.uid() })) };
    const ctx = Object.assign(renderCtx(0), { k: 4, u: 'px', editor: true, preview: true });
    const host = h('div', { style: 'position:relative' }); measureHost.appendChild(host);
    const ns = M.renderMark(tmp, ctx, host); M.measureText(tmp, ns, 4); host.remove();
    const u = M.unionBox(tmp.els) || { x: 0, y: 0, w: 1, h: 1 };
    const k = Math.min((boxW - 12) / Math.max(u.w, 1), (boxH - 10) / Math.max(u.h, 1), 3.2);
    const wrap = h('div', { style: `left:${(boxW - u.w * k) / 2 - u.x * k}px;top:${(boxH - u.h * k) / 2 - u.y * k}px` });
    M.renderMark(tmp, Object.assign(ctx, { k }), wrap);
    return wrap;
  }
  let modCache = null;
  function renderLeft() { renderLeft0(); tidyHelp($('#left-body')); }
  // 左栏：竖向图标导航，每一项一个独立面板，面板标题栏右边是这一栏的主要操作
  const LEFT_TABS = [
    ['elements', '元素', 'nel'], ['fields', '字段', 'nfield'], ['modules', '模块', 'nmod'],
    ['layers', '图层', 'nlayer'], ['specs', '箱规', 'nspec'],
  ];
  function renderRail() {
    const rail = $('#left-tabs'); rail.innerHTML = '';
    $('#left-panel').setAttribute('aria-labelledby', 'rail-' + S.leftTab);
    LEFT_TABS.forEach(([k, t, icn], i) => {
      if (i === 3 || i === 4) rail.appendChild(h('span', { class: 'rail-sep', 'aria-hidden': 'true' }));
      rail.appendChild(h('button', { type: 'button', role: 'tab', id: 'rail-' + k, 'aria-controls': 'left-panel', tabindex: S.leftTab === k ? 0 : -1,
        class: 'rail-btn' + (S.leftTab === k ? ' on' : ''), 'aria-selected': String(S.leftTab === k), 'data-tab': k, title: t, onClick: () => {
        S.leftTab = k; savePrefs(); renderLeft();
        document.getElementById('rail-' + k)?.focus({ preventScroll: true });
      } }, ic(icn), h('span', null, t)));
    });
  }
  function panelHead(title, ...acts) {
    const hd = $('#left-head'); hd.innerHTML = '';
    add(hd, h('span', { class: 'title' }, title), h('div', { class: 'spacer' }), acts);
  }
  function renderLeft0() {
    const body = $('#left-body'), scroll = body.scrollTop;
    body.replaceChildren();
    if (!LEFT_TABS.some((x) => x[0] === S.leftTab)) S.leftTab = 'layers';
    body.classList.toggle('layers-body', S.leftTab === 'layers');
    renderRail();
    const T = (LEFT_TABS.find((x) => x[0] === S.leftTab) || [])[1];
    if (S.leftTab === 'elements') { panelHead('元素'); add(body, renderElements()); return; }
    if (S.leftTab === 'fields') {
      panelHead('字段行', h('button', { class: 'btn btn-sm', type: 'button', title: '自己定义一个常用的字段行', onClick: () => openFieldLineModal(null) }, ic('plus'), '自定义'));
      add(body, renderFieldLines()); updateFieldHint(); return;
    }
    if (S.leftTab === 'layers') {
      const showBoards = !S.moduleEdit && S.mode === 'design';
      panelHead('图层',
        showBoards ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', title: '查看全部画板（Shift+1）', onClick: fitZoom }, '全览') : null,
        showBoards ? iconBtn('plus', '添加画板', () => addBoard('blank'), 'btn-sm') : null,
        showBoards ? h('button', { class: 'btn btn-icon btn-ghost btn-sm', type: 'button', 'aria-label': '画板操作', title: '画板操作',
          onClick: (e) => {
            const a = e.currentTarget;
            popMenu(a, [['复制当前画板', () => addBoard('copy')], ['从其他文件加入画板…', () => importBoardsFrom(a)]]);
          } }, '⋯') : null);
      renderLayers(body);
      body.scrollTop = scroll;
      return;
    }
    if (S.leftTab === 'specs') panelHead('箱规', h('button', { class: 'btn btn-sm', type: 'button', onClick: () => openSpecModal(null) }, ic('plus'), '新建'));
    else panelHead(T, h('button', { class: 'btn btn-sm', type: 'button', title: '用元素拼一个自己的模块，以后一点就放进来', onClick: () => { if (!moduleBlocked()) enterModuleEdit(null); } }, ic('plus'), '新建'));
    if (S.leftTab === 'modules') {
      if (!modCache) {
        modCache = h('div', { class: 'mod-cat', style: 'display:flex;flex-direction:column;gap:14px' },
          null);
        const lib = libraryModules();
        MOD_CATS.forEach(([catId, catT]) => {
          const items = applyOrder(lib.filter((x) => x.cat === catId), ((Store.data.settings || {}).moduleOrder || {})[catId], (x) => x.id);
          if (!items.length) return;
          const grid = h('div', { class: 'mod-grid' });
          items.forEach((lm) => {
            const prev = h('div', { class: 'mod-prev' });
            const acts = h('div', { class: 'mod-acts' }, moreBtn(() => [
              ['放进唛头', () => insertModule({ make: () => modEls(lm) })],
              ['编辑内容', () => { if (!moduleBlocked()) enterModuleEdit(lm); }],
              ['重命名', () => renameModule(lm, b.querySelector('.mod-t-n'))],
              lm.custom ? ['复制一份', () => duplicateModule(lm)] : null,
              lm.modified ? ['恢复默认样子', () => { if (confirm(`把“${lm.title}”恢复成默认样子？你的修改会丢掉。`)) resetBuiltinModule(lm); }] : null,
              ['删除', () => deleteLibraryItem('modules', lm, () => { modCache = null; renderLeft(); }), 'danger'],
            ], '模块操作 · ' + lm.title));
            const b = h('div', { class: 'mod', role: 'button', tabindex: '0', draggable: 'true', title: lm.title,
              onClick: (e) => { if (e.target.closest('.mod-acts') || e.target.closest('input') || e.detail > 1) return; insertModule({ make: () => modEls(lm) }); },
              onKeydown: (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); insertModule({ make: () => modEls(lm) }); } } },
              prev, acts, h('span', { class: 'mod-t' }, h('span', { class: 'mod-t-n' }, lm.title), lm.modified ? h('span', { class: 'mod-tag' }, '已改') : null));
            b.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/x-module', lm.id); });
            makeSortable(b, 'mod', lm.id, catId, 'x', async (from, to, after) => {
              const mo = Object.assign({}, (Store.data.settings || {}).moduleOrder);
              mo[catId] = moveInList(items.map((x) => x.id), from, to, after);
              await Store.putSettings({ moduleOrder: mo }); modCache = null; renderLeft();
            });
            grid.appendChild(b);
            requestAnimationFrame(() => prev.appendChild(modulePreview(modEls(lm), prev.clientWidth || 120, prev.clientHeight || 54)));
          });
          modCache.appendChild(h('div', { class: 'mod-cat' }, h('span', { class: 'cap mod-cat-t' }, catT), grid));
        });
        // 已隐藏的内置模块和字段行
        const hidMods = libraryModules(true).filter((x) => x.hidden), hidFl = allFieldLines(true).filter((x) => x.hidden);
        if (hidMods.length || hidFl.length) {
          const hl = h('div', { class: 'list', style: 'gap:4px' });
          hidMods.forEach((lm) => hl.appendChild(h('div', { class: 'row-item', style: 'cursor:default' }, h('span', { class: 'kind' }, '模块'), h('div', { class: 'row-main' }, h('span', { class: 'row-t' }, lm.title)),
            h('button', { class: 'btn btn-sm', type: 'button', onClick: () => resetBuiltinModule(lm) }, '找回'),
            h('button', { class: 'btn btn-sm btn-danger', type: 'button', onClick: () => deleteLibraryItem('modules', lm, () => { modCache = null; renderLeft(); }) }, '删除'))));
          hidFl.forEach((fl) => hl.appendChild(h('div', { class: 'row-item', style: 'cursor:default' }, h('span', { class: 'kind' }, '字段行'), h('div', { class: 'row-main' }, h('span', { class: 'row-t' }, fl.orig.label)), h('button', { class: 'btn btn-sm', type: 'button', onClick: async () => { await setFlOverride(fl.key, null); renderLeft(); } }, '找回'))));
          modCache.appendChild(h('div', { class: 'sec' }, h('span', { class: 'lbl' }, `已隐藏（${hidMods.length + hidFl.length}）`), hl));
        }
        modCache.appendChild(trashSection('modules'));
      }
      add(body, modCache);
    } else if (S.leftTab === 'specs') renderSpecs(body);
  }
  function renderLeftIfLayers() { if (S.leftTab === 'layers') renderLeft(); }
  const tableText = (el) => (el.cells || []).map((row) => (row || []).map((c) => (c && c.t) || '').join(' ')).join(' ');
  const KIND = { table: '表格', qr: '二维码', svg: 'SVG', text: '文字', rect: '矩形', ellipse: '椭圆', triangle: '三角', diamond: '菱形', line: '直线', arrow: '箭头', barcode: '条码', image: '图片', symbol: '标志' };
  function renderLayers(body) {
    if (S.moduleEdit || S.mode !== 'design') { renderBoardLayers(body, curBoard(S.doc), S.doc._bi); return; }
    const list = h('div', { class: 'board-list', id: 'boards', role: 'list', 'aria-label': '画板与图层' });
    S.doc.boards.forEach((board, index) => {
      const active = index === S.doc._bi, collapsed = S.collapsedBoards.has(board.id);
      const open = h('button', { class: 'board-open', type: 'button', title: board.name, 'aria-current': active ? 'true' : null,
        onClick: () => switchBoard(index), onDblclick: () => renameBoard(index) },
        ic('document'), h('span', { class: 'board-name' }, board.name),
        h('span', { class: 'board-size' }, M.r1(board.mark.w) + ' × ' + M.r1(board.mark.h)));
      const toggle = h('button', { class: 'board-disclosure', type: 'button', 'aria-label': (collapsed ? '展开 ' : '收起 ') + board.name, 'aria-expanded': String(!collapsed),
        onClick: () => {
          if (collapsed) S.collapsedBoards.delete(board.id); else S.collapsedBoards.add(board.id);
          renderLeft();
          body.querySelectorAll('.board-disclosure')[index]?.focus();
        } }, ic('down'));
      const more = h('button', { class: 'btn btn-icon btn-ghost btn-xs board-row-more', type: 'button',
        title: '画板操作 · ' + board.name, 'aria-label': '画板操作 · ' + board.name, onClick: (e) => boardMenu(e.currentTarget, index) }, '⋯');
      const row = h('div', { class: 'board-list-row' + (active ? ' on' : ''), draggable: 'true',
        onContextmenu: (e) => { e.preventDefault(); boardMenu({ x: e.clientX, y: e.clientY }, index); },
        onDragstart: (e) => {
          e.dataTransfer.setData('text/x-cartonly-board', board.id);
          e.dataTransfer.effectAllowed = 'move';
        },
      }, toggle, open, more);
      const frame = h('section', { class: 'layer-board', role: 'listitem', 'data-layer-board': board.id,
        onDragover: (e) => {
          const types = e.dataTransfer.types;
          if (!types.includes('text/x-cartonly-layers') && !types.includes('text/x-cartonly-board')) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (types.includes('text/x-cartonly-layers')) row.classList.add('layer-drop');
          else {
            const rect = row.getBoundingClientRect(), after = e.clientY > rect.top + rect.height / 2;
            row.classList.toggle('drop-before', !after);
            row.classList.toggle('drop-after', after);
          }
        },
        onDragleave: (e) => { if (!frame.contains(e.relatedTarget)) row.classList.remove('layer-drop', 'drop-before', 'drop-after'); },
        onDrop: (e) => {
          const payload = e.dataTransfer.getData('text/x-cartonly-layers');
          const from = S.doc.boards.findIndex((b) => b.id === e.dataTransfer.getData('text/x-cartonly-board'));
          const edge = index + (row.classList.contains('drop-after') ? 1 : 0);
          clearLayerDrop();
          if (payload) { e.preventDefault(); dropLayersOnBoard(payload, board); }
          else if (from >= 0) { e.preventDefault(); moveBoardTo(from, edge > from ? edge - 1 : edge); }
        },
        onDragend: clearLayerDrop,
      }, row);
      if (!collapsed) renderBoardLayers(frame, board, index);
      list.appendChild(frame);
    });
    body.appendChild(list);
  }
  function clearLayerDrop() {
    markBoardDrop(null);
    document.querySelectorAll('.layer-drop, .drop-before, .drop-after').forEach((node) => node.classList.remove('layer-drop', 'drop-before', 'drop-after'));
  }
  function beginLayerDrag(e, board, members) {
    const layers = members.filter(pickable);
    if (!layers.length || e.target.closest('.acts')) { e.preventDefault(); return; }
    e.dataTransfer.setData('text/x-cartonly-layers', JSON.stringify({ doc: S.doc.id, board: board.id, ids: layers.map((el) => el.id) }));
    e.dataTransfer.effectAllowed = 'move';
  }
  function dropLayersOnBoard(payload, target, point) {
    let data;
    try { data = JSON.parse(payload); } catch (err) { return; }
    if (data?.doc !== S.doc.id || !Array.isArray(data.ids)) return;
    const board = S.doc.boards.find((b) => b.id === data.board);
    if (!board || board === target) return;
    moveLayersIntoBoard(board, target, board.els.filter((el) => data.ids.includes(el.id) && pickable(el)), point);
  }
  function moveLayersIntoBoard(board, target, layers, point) {
    if (!layers.length) return;
    const box = M.unionBox(layers);
    const x = point ? point.x - target.position.x : box.x, y = point ? point.y - target.position.y : box.y;
    const dx = Math.max(0, Math.min(x, target.mark.w - box.w)) - box.x;
    const dy = Math.max(0, Math.min(y, target.mark.h - box.h)) - box.y;
    transferLayers(board, target, layers, { x: dx, y: dy });
  }
  function layerMoveMenu(e, board, layers) {
    if (S.moduleEdit || S.mode !== 'design' || S.doc.boards.length < 2 || !layers.some(pickable)) return;
    e.preventDefault(); e.stopPropagation();
    popMenu(e.type === 'keydown' ? e.currentTarget : { x: e.clientX, y: e.clientY },
      S.doc.boards.filter((b) => b !== board).map((b) => ['移到「' + b.name + '」', () => moveLayersIntoBoard(board, b, layers.filter(pickable))]));
  }
  function renderBoardLayers(body, board, index) {
    if (!board.els.length) return;
    const draggable = !S.moduleEdit && S.mode === 'design';
    const list = h('div', { class: 'list layer-children' });
    const shownG = new Set();
    board.els.slice().reverse().forEach((el) => {
      // 组：先放一行组标题，组员缩进排在下面
      if (el.g && !shownG.has(el.g)) {
        shownG.add(el.g);
        const g = el.g, mem = board.els.filter((item) => item.g === g);
        const gOn = index === S.doc._bi && mem.every((m) => S.sel.includes(m.id));
        const selectGroup = (e) => {
          if (e.target.closest('.acts')) return;
          switchBoard(index, index !== S.doc._bi);
          S.enteredGroup = null;
          const ids = mem.filter(pickable).map((m) => m.id);
          S.sel = e.shiftKey ? Array.from(new Set(S.sel.concat(ids))) : ids;
          renderOverlay(); renderRight(); renderLeft();
        };
        list.appendChild(h('div', { class: 'row-item grp-row' + (gOn ? ' on' : ''), tabindex: '0', role: 'button',
          draggable: String(draggable), onClick: selectGroup, onKeydown: (e) => layerKeydown(e, selectGroup, board, mem),
          onDragstart: (e) => beginLayerDrag(e, board, mem), onContextmenu: (e) => layerMoveMenu(e, board, mem) },
        h('span', { class: 'kind' }, '组'),
        h('div', { class: 'row-main' }, h('span', { class: 'row-t' }, `${mem.length} 个元素`)),
        h('div', { class: 'acts' }, h('button', { class: 'btn btn-sm btn-icon btn-ghost', type: 'button', title: '取消编组', onClick: () => { switchBoard(index); S.sel = mem.map((m) => m.id); ungroupSel(); } }, ic('ungroup')))));
      }
      const on = index === S.doc._bi && S.sel.includes(el.id);
      const label = el.type === 'text' ? el.text.split('\n')[0] || '（空文字）' : el.type === 'barcode' ? `${((M.BARCODE_TYPES.find((t) => t.id === (el.fmt || 'ean13')) || {}).t || '')} ${el.code}` : el.type === 'qr' ? (el.data || '').split('\n')[0] : el.type === 'table' ? `${(el.rows || []).length} × ${(el.cols || []).length} · ${tableText(el).replace(/\s+/g, ' ').slice(0, 24)}` : el.type === 'symbol' ? (M.SYMBOLS[el.kind] || {}).t : el.type === 'svg' ? (el.name || 'SVG 图标') : `${M.r1(el.w)} × ${M.r1(el.h)} mm`;
      const selectLayer = (e) => {
        if (e.target.closest('.acts')) return;
        switchBoard(index, index !== S.doc._bi);
        // 在图层里点组员：直接进组选这一个
        S.enteredGroup = el.g || null;
        S.sel = e.shiftKey ? (on ? S.sel.filter((x) => x !== el.id) : S.sel.concat(el.id)) : [el.id];
        renderOverlay(); renderRight(); renderLeft();
      };
      const dragLayers = () => on ? selEls() : [el];
      const row = h('div', { class: 'row-item' + (on ? ' on' : '') + (el.hidden ? ' dim' : '') + (el.g ? ' in-grp' : ''), tabindex: '0', role: 'button',
        'data-layer-id': el.id, draggable: String(draggable && pickable(el)), onClick: selectLayer,
        onKeydown: (e) => layerKeydown(e, selectLayer, board, dragLayers()),
        onDragstart: (e) => beginLayerDrag(e, board, dragLayers()), onContextmenu: (e) => layerMoveMenu(e, board, dragLayers()) },
      h('span', { class: 'kind' }, (el.sym ? 'DataMatrix' : KIND[el.type]) || el.type),
      h('div', { class: 'row-main' }, h('span', { class: 'row-t' }, label), el.cond && el.cond.field ? h('span', { class: 'lay-tag', title: `条件：${el.cond.field}` }, '条件') : null, el.vary && el.vary.field ? h('span', { class: 'lay-tag', title: `按 ${el.vary.field} 换图` }, '换图') : null),
      h('div', { class: 'acts' },
        h('button', { class: 'btn btn-sm btn-icon btn-ghost', type: 'button', title: el.locked ? '解锁' : '锁定（画板上点不中）', onClick: () => { el.locked = !el.locked; if (el.locked) S.sel = S.sel.filter((x) => x !== el.id); commitRender(); } }, ic(el.locked ? 'lock' : 'unlock')),
        h('button', { class: 'btn btn-sm btn-icon btn-ghost', type: 'button', title: el.hidden ? '显示' : '隐藏（不打印）', onClick: () => { el.hidden = !el.hidden; commitRender(); } }, ic(el.hidden ? 'eyeoff' : 'eye'))));
      list.appendChild(row);
    });
    add(body, list, null);
  }
  function layerKeydown(e, select, board, layers) {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) layerMoveMenu(e, board, layers);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); select(e); }
  }

  function specSummary(s) {
    return [s.color, s.qty ? s.qty + ' PCS' : '', s.l && s.w && s.h ? `${s.l}×${s.w}×${s.h} cm` : '', s.gw ? `G.W. ${s.gw} kg` : ''].filter(Boolean).join(' · ') || '还没填内容';
  }
  let specQuery = '';
  function renderSpecs(body) {
    const specs = Object.values(Store.data.specs).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const search = h('input', { class: 'inp inp-sm', type: 'search', placeholder: '搜索货号、品名…', 'aria-label': '搜索箱规', value: specQuery,
      onInput: (e) => { specQuery = e.target.value; draw(); } });
    add(body, 
      h('div', { class: 'spec-library-controls' }, search,
        h('button', { class: 'btn btn-sm', type: 'button', onClick: openImportModal, title: '复制 Excel / WPS 里的装箱单，一次导入很多个箱规' }, ic('copy'), '从 Excel 粘贴导入')),
    );
    const list = h('div', { class: 'list spec-library-results' });
    function draw() {
      const q = specQuery.trim().toLowerCase();
      const shown = q ? specs.filter((s) => JSON.stringify(s).toLowerCase().includes(q)) : specs;
      list.replaceChildren();
      if (!shown.length) add(list, h('p', { class: 'cap', role: 'status' }, q ? '没有匹配的箱规' : '空'),
        q ? h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { search.value = specQuery = ''; draw(); search.focus(); } }, '清除搜索') : null);
      shown.forEach((s) => {
        const on = s.id === S.specId;
        const select = h('button', { class: 'spec-library-select', type: 'button', 'aria-pressed': String(on), onClick: () => {
          setSpec(on ? null : s.id);
          [...$('#left-body').querySelectorAll('.card-item')].find((row) => row.dataset.id === s.id)?.querySelector('.spec-library-select')?.focus({ preventScroll: true });
        } }, h('span', { class: 'row-t' }, specName(s)), h('span', { class: 'row-s' }, (s.name ? s.name + ' · ' : '') + specSummary(s)));
        list.appendChild(h('div', { class: 'card-item spec-library-card' + (on ? ' on' : ''), 'data-id': s.id }, select, moreBtn(() => [
          ['编辑内容', () => openSpecModal(s)],
          ['重命名', () => inlineRename(list.querySelector(`[data-id="${s.id}"] .row-t`), specName(s), async (title) => { await Store.put('specs', Object.assign(M.clone(s), { title })); if (S.specId === s.id) applySpecToDoc(s.id); renderSpecSelect(); renderAll(); toast(`已改名：${title}`); })],
          ['复制一份', async () => { const c = Object.assign(M.clone(s), { id: 's' + M.uid(), title: copyName(specName(s)) }); delete c.createdAt; await Store.put('specs', c); renderSpecSelect(); renderLeft(); toast(`已复制：${c.title}`); }],
          ['删除', async () => { if (!confirm(`删除箱规“${specName(s)}”？会移到回收站，可以随时恢复。`)) return; await Store.del('specs', s.id); if (S.specId === s.id) S.specId = null; renderSpecSelect(); renderAll(); toast('已移到回收站'); }, 'danger'],
        ], '箱规操作 · ' + specName(s))));
      });
    }
    draw();
    add(body, list, trashSection('specs'));
  }
  const TRASH_DAYS = 90;
  let trashOpen = { specs: false, templates: false, modules: false, starters: false };
  function trashSection(coll, redraw, expanded = false) {
    const again = () => { if (redraw) redraw(); else renderLeft(); };
    const items = Object.values((Store.data.trash || {})[coll] || {}).filter((x) => (!x.builtinKey || x.recoverableBuiltin) && (Date.now() - (x.deletedAt || 0)) < TRASH_DAYS * 86400000).sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
    const sec = h('div', { class: 'sec' });
    if (!expanded) sec.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', style: 'justify-content:space-between', 'aria-expanded': String(trashOpen[coll]), onClick: () => { trashOpen[coll] = !trashOpen[coll]; if (coll === 'modules') modCache = null; again(); } },
      h('span', null, `回收站（${items.length}）`), ic(trashOpen[coll] ? 'up' : 'down')));
    if (!expanded && !trashOpen[coll]) return sec;
    if (!items.length) { sec.appendChild(h('p', { class: 'cap', style: 'margin:0' }, '空')); return sec; }
    const nameOf = (x) => coll === 'specs' ? specName(x) : coll === 'modules' ? (x.title || '未命名模块') : coll === 'starters' ? (x.title || '未命名模板') : fileName(x);
    sec.appendChild(h('div', { class: 'row', style: 'gap:8px' },
      h('span', { class: 'cap', style: 'flex:1' }, `删除超过 ${TRASH_DAYS} 天的会自动彻底清除。`),
      h('button', { class: 'btn btn-sm btn-danger', type: 'button', onClick: async () => {
        if (!confirm(`彻底删除回收站里的 ${items.length} 项？删除后无法恢复。`)) return;
        try { await Store.emptyTrash(coll); modCache = null; renderAll(); redraw && redraw(); toast('回收站已清空'); }
        catch (e) { toast('需要连上软路由才能清空回收站。'); }
      } }, '清空回收站')));
    const list = h('div', { class: 'list', style: 'gap:6px' });
    items.forEach((x) => {
      const d = new Date(x.deletedAt || Date.now()), title = nameOf(x);
      const left = Math.max(0, TRASH_DAYS - Math.floor((Date.now() - (x.deletedAt || Date.now())) / 86400000));
      list.appendChild(h('div', { class: 'card-item', style: 'cursor:default' },
        h('div', { class: 'row' },
          h('span', { class: 'row-t', style: 'flex:1;color:var(--muted)' }, title),
          h('button', { class: 'btn btn-sm', type: 'button', onClick: async () => {
            try { await Store.restore(coll, x.id); modCache = null; renderSpecSelect(); renderAll(); redraw && redraw(); toast(`已恢复：${title}`); }
            catch (e) { toast('需要连上软路由才能恢复。'); }
          } }, '恢复'),
          h('button', { class: 'btn btn-sm btn-danger', type: 'button', title: '彻底删除，无法恢复', onClick: async () => {
            if (!confirm(`彻底删除“${title}”？删除后无法恢复。`)) return;
            try { await Store.purge(coll, x.id); modCache = null; renderAll(); redraw && redraw(); toast(`已彻底删除：${title}`); }
            catch (e) { toast('需要连上软路由才能彻底删除。'); }
          } }, '彻底删除')),
        h('span', { class: 'row-s' }, `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} 删除 · ${left} 天后自动清除` + (coll === 'specs' ? ' · ' + specSummary(x) : ''))));
    });
    sec.appendChild(list);
    return sec;
  }
  function refreshBoardSpecs(doc = S.doc) { (doc.boards || []).forEach((b) => { if (b.data && b.data.specId && Store.data.specs[b.data.specId]) b.data.spec = M.clone(Store.data.specs[b.data.specId]); }); }
  // 让某张唛头单独用一个箱规（id = null 且 follow：改回跟随整份文件）
  function setBoardSpec(b, id, follow) {
    if (follow) delete b.data; else { const sp = id && Store.data.specs[id]; b.data = { specId: id || null, spec: sp ? M.clone(sp) : null }; }
    checkpoint(); renderSpecSelect(); renderAll();
  }
  function boardSpecMenu(anchor, b) {
    const specs = Object.values(Store.data.specs).sort((a, c) => specName(a).localeCompare(specName(c), 'zh'));
    popMenu(anchor, [[(b.data ? '' : '✓ ') + '跟随整份文件', () => setBoardSpec(b, null, true)], '-',
      ...specs.map((sp) => [(b.data && b.data.specId === sp.id ? '✓ ' : '') + specName(sp), () => setBoardSpec(b, sp.id)])]);
  }
  function setSpec(id) {
    const b = S.doc && S.doc.boards && !S.moduleEdit ? curBoard(S.doc) : null;
    if (b && b.data) { setBoardSpec(b, id); return; }
    applySpecToDoc(id);
    renderSpecSelect(); renderAll();
  }
  // 选箱规：已保存的唛头里，换箱规就是修改这个文件（要再保存才生效）
  function applySpecToDoc(id) {
    S.specId = id || null; savePrefs(); modCache = null;
    if (S.doc && S.doc.data) {
      const sp = id && Store.data.specs[id];
      S.doc.data = Object.assign({}, S.doc.data, { specId: id || null, spec: sp ? M.clone(sp) : null });
      checkpoint();
    }
  }
  function renderSpecSelect() {
    const sel = $('#spec-select');
    const options = new Map([['', '不套用箱规']]);
    Object.values(Store.data.specs).sort((a, b) => specName(a).localeCompare(specName(b), 'zh')).forEach((s) => options.set(s.id, specName(s)));
    const dd = S.doc && S.doc.data;
    const b = S.doc && S.doc.boards && !S.moduleEdit ? curBoard(S.doc) : null;
    for (const data of [dd, b?.data]) {
      if (data?.specId && !options.has(data.specId)) {
        options.set(data.specId, `${specName(data.spec)}（已从箱规库删除）`);
      }
    }
    const entries = [...options], existing = [...sel.options];
    if (existing.length !== entries.length || existing.some((opt, i) => opt.value !== entries[i][0] || opt.textContent !== entries[i][1])) {
      existing.forEach((opt) => opt.remove());
      sel.append(...entries.map(([value, name]) => h('option', { value }, name)));
    }
    const value = (b?.data ? b.data.specId : S.specId) || '';
    if (sel.value !== value) sel.value = value;
    sel.title = b && b.data ? `“${b.name}”单独用这个箱规（在底部标签的 ⋯ 里可以改回跟随整份文件）` : '';
    sel.classList.toggle('spec-own', !!(b && b.data));
  }
  function renderDataState() {
    const box = $('#data-state'); if (!box) return;
    box.innerHTML = '';
    if (S.moduleEdit || !S.doc) return;
    const dd = S.doc.data, saved = LocalFiles ? !!activeTab()?.project : !!Store.data.templates[S.doc.id];
    if (!dd) {
      if (saved) add(box, h('span', { class: 'cap', title: '这份唛头是旧版本保存的，没有记录当时的数据。再保存一次就会把现在的箱规、全局字段和日期固定下来。' }, '旧文件 · 保存一次后固定数据'));
      return;
    }
    const at = new Date(dd.at || Date.now()), stale = dataStale();
    add(box, h('span', { class: 'cap', title: `箱规、全局字段和日期按 ${at.getMonth() + 1}/${at.getDate()} 保存时的内容显示和打印，不会随箱规库变化。` }, `数据已固定 · ${dd.date}`));
    if (stale && stale.length) add(box, h('button', { class: 'btn btn-sm', type: 'button', title: `${stale.join('、')}和保存时不一样。点击换成最新的，再保存才生效。`, onClick: () => {
      S.doc.data = snapshotData(S.doc.data.specId); refreshBoardSpecs(); checkpoint(); renderAll(); toast('已换成最新数据，保存后生效');
    } }, '更新为最新数据'));
  }

  function openModal(build) {
    const modal = $('#modal');
    modal.className = 'modal';
    modal.replaceChildren();
    build(modal);
    const title = modal.querySelector('.modal-h .title, .set-nav-h .title, h2');
    modal.setAttribute('aria-label', title?.textContent || 'Cartonly');
    const initial = modal.querySelector('[autofocus], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])');
    if (!modal.open) modal.showModal();
    initial?.focus({ preventScroll: true });
    return closeModal;
  }
  const closeModal = () => $('#modal').close();
  $('#modal').addEventListener('click', (e) => {
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX >= rect.right || e.clientY < rect.top || e.clientY >= rect.bottom) closeModal();
  });
  // 箱规的显示名称：自己起的名字优先，没起就用货号
  function specName(x) { return (x && (String(x.title || '').trim() || x.item)) || '未命名箱规'; }
  function openSpecModal(spec) {
    const isNew = !spec;
    const s = spec ? M.clone(spec) : M.newSpec();
    if (!s.extra) s.extra = [];
    openModal((m) => {
      const extraBox = h('div', { class: 'list', style: 'gap:6px' });
      const drawExtra = () => {
        extraBox.innerHTML = '';
        s.extra.forEach((x, i) => extraBox.appendChild(h('div', { class: 'row' },
          h('input', { class: 'inp', placeholder: '字段名，如 PO号', value: x.k, onInput: (e) => (x.k = e.target.value.replace(/[{}]/g, '')) }),
          h('input', { class: 'inp', placeholder: '内容', value: x.v, onInput: (e) => (x.v = e.target.value) }),
          iconBtn('trash', '删除这个字段', () => { s.extra.splice(i, 1); drawExtra(); }, 'btn-ghost'))));
      };
      drawExtra();
      const grid = h('div', { class: 'grid2' });
      M.SPEC_FIELDS.forEach((f) => grid.appendChild(h('label', { class: 'field', style: f.k === 'item' ? 'grid-column:1/-1' : '' },
        h('span', { class: 'sec-h' }, h('span', { class: 'lbl' }, f.t + (['l', 'w', 'h'].includes(f.k) ? ' cm' : ['nw', 'gw'].includes(f.k) ? ' kg' : '')), h('span', { class: 'tok' }, '{' + f.t + '}')),
        h('input', { class: 'inp', placeholder: f.hint, inputmode: f.num ? 'decimal' : 'text', value: s[f.k] || '', onInput: (e) => (s[f.k] = e.target.value.trim()) }))));
      add(m, 
        h('div', { class: 'modal-h' }, h('span', { class: 'title' }, isNew ? '新建箱规' : '编辑箱规'), null),
        h('label', { class: 'field' },
          h('span', { class: 'sec-h' }, h('span', { class: 'lbl' }, '显示名称'), null),
          h('input', { class: 'inp', placeholder: s.item ? `不填就显示“${s.item}”` : '比如 KM-1578 黑色 / 客户 A', value: s.title || '', onInput: (e) => (s.title = e.target.value) })),
        grid,
        h('div', { class: 'sec' }, h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '自定义字段'), h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { s.extra.push({ k: '', v: '' }); drawExtra(); } }, ic('plus'), '加字段')),
          null, extraBox),
        h('div', { class: 'row', style: 'justify-content:space-between' },
          isNew ? h('span') : h('button', { class: 'btn btn-danger', type: 'button', onClick: async () => { if (!confirm(`删除箱规“${specName(s)}”？会移到回收站，可以随时恢复。`)) return; await Store.del('specs', s.id); if (S.specId === s.id) S.specId = null; closeModal(); renderSpecSelect(); renderAll(); toast('已移到回收站'); } }, '删除'),
          h('div', { class: 'row' },
            h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'),
            h('button', { class: 'btn btn-primary', type: 'button', onClick: async () => {
              s.extra = s.extra.filter((x) => x.k);
              await Store.put('specs', s); closeModal(); applySpecToDoc(s.id); renderSpecSelect(); renderAll();
              toast(Store.online ? `已保存箱规：${specName(s)}` : '已暂存到本机，连上软路由后自动同步');
            } }, '保存箱规'))),
      );
    });
  }

  // ---------------- 首页文件库 ----------------
  const HOME = { view: 'recent', folder: null, query: '', sort: 'recent', recent: {} };
  try { HOME.recent = JSON.parse(localStorage.getItem('cm.recent') || '{}') || {}; } catch (e) {}
  const localLibrary = { recent: [], pins: [], directory: '', recentView: 'cards' };
  try { Object.assign(localLibrary, JSON.parse(localStorage.getItem('cm.localLibrary') || '{}')); } catch (e) {}
  let localTrail = [], folderContents = null, folderRevision = 0;
  const homeFolder = () => HOME.view === 'disk' ? localTrail.at(-1) : null;
  const localDirectory = () => homeFolder()?.path || localLibrary.directory;
  const localPathKey = (value) => window.cartonly?.platform === 'win32' ? value.toLowerCase() : value;
  function persistLocalLibrary() {
    try { localStorage.setItem('cm.localLibrary', JSON.stringify(localLibrary)); } catch (e) {}
  }
  function rememberLocalFile({path, key, name, directory, modified}) {
    localLibrary.recent = [{ path, key, name, directory, modified, opened: Date.now() },
      ...localLibrary.recent.filter((item) => item.key !== key)].slice(0, 120);
    localLibrary.directory = directory;
    persistLocalLibrary();
  }
  const fileName = (doc) => doc.name || UNTITLED;
  const folders = () => Object.values(Store.data.folders).sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true }));
  const fileFolder = (doc) => Store.data.folders[doc.folderId] || null;
  const currentFile = (doc) => S.hasFile && S.doc.id === doc.id;

  function rememberFile(id) {
    if (LocalFiles) {
      const project = files.get(id)?.project;
      if (project) rememberLocalFile(project);
      return;
    }
    const opened = { ...HOME.recent, [id]: Date.now() };
    HOME.recent = Object.fromEntries(Object.entries(opened).sort((a, b) => b[1] - a[1]).slice(0, 120));
    try { localStorage.setItem('cm.recent', JSON.stringify(HOME.recent)); } catch (e) {}
  }

  function setHomeScreen(on) {
    S.home = on;
    $('#app').classList.toggle('show-home', on);
    $('#file-home').classList.toggle('hidden', !on);
    $('#workspace').classList.toggle('hidden', on);
  }

  function selectLibrary(view, folder = null) {
    if (LocalFiles) localTrail = [];
    Object.assign(HOME, { view, folder, query: '', sort: view === 'recent' ? 'recent' : 'updated' });
    renderHome();
  }

  function showHome(view) {
    if (moduleBlocked()) return;
    finishCurrentTab();
    setHomeScreen(true);
    renderFileTabs(); persistWorkspace();
    if (view) selectLibrary(view); else renderHome();
    if (homeFolder()) void refreshLocalFolder();
    $('#home-title').focus();
  }

  function showEditor() {
    setHomeScreen(false);
    if (S.mode === 'layout') fitSheet(); else fitZoom();
    stage.focus({ preventScroll: true });
  }

  function homeNavButton(label, icon, on, action) {
    return h('button', { class: 'home-nav-btn' + (on ? ' on' : ''), type: 'button', 'aria-current': on ? 'page' : null, onClick: action }, ic(icon), h('span', null, label));
  }

  function renderHome() {
    if (!S.home) return;
    renderHomeDrafts();
    if (LocalFiles) { renderLocalHome(); return; }
    const selectedFolder = Store.data.folders[HOME.folder];
    if (HOME.view === 'folder' && !selectedFolder) Object.assign(HOME, { view: 'all', folder: null });
    const folderRows = folders().map((folder) => h('div', { class: 'home-folder-row' },
      homeNavButton(folder.name, 'nfile', HOME.folder === folder.id, () => selectLibrary('folder', folder.id)),
      moreBtn(() => [['重命名…', () => editFolder(folder)], ['删除空文件夹', () => deleteFolder(folder)]], '文件夹操作 · ' + folder.name)));
    $('#home-navigation').replaceChildren(
      h('nav', { class: 'home-nav-group', 'aria-label': '文件库' },
        homeNavButton('最近使用', 'clock', HOME.view === 'recent', () => selectLibrary('recent')),
        homeNavButton('所有文件', 'document', HOME.view === 'all', () => selectLibrary('all')),
        homeNavButton('回收站', 'trash', HOME.view === 'trash', () => selectLibrary('trash'))),
      h('nav', { class: 'home-nav-group home-folder-group', 'aria-label': '文件夹' },
        h('div', { class: 'home-nav-heading' }, h('span', null, '文件夹'), h('button', {
          class: 'btn btn-icon btn-ghost btn-sm', type: 'button', 'aria-label': '新建文件夹', title: '新建文件夹', onClick: () => editFolder(),
        }, ic('plus'))),
        homeNavButton('未归类', 'nfile', HOME.view === 'loose', () => selectLibrary('loose')), ...folderRows),
      h('div', { class: 'home-nav-footer' },
        h('button', { class: 'home-nav-btn', type: 'button', 'aria-haspopup': 'menu', onClick: (e) => popMenu(e.currentTarget, [
          ['导出备份…', exportBackup], ['导入备份…', () => $('#import-input').click()],
        ]) }, ic('document'), h('span', null, '备份'))));
    $('#home-section-title').textContent = ({ recent: '最近使用', all: '所有文件', loose: '未归类', trash: '回收站' })[HOME.view] || selectedFolder.name;
    $('#home-search').value = HOME.query;
    $('#home-sort').value = HOME.sort;
    $('#home-filters').classList.toggle('hidden', HOME.view === 'trash');
    renderHomeFiles();
  }

  function renderHomeDrafts() {
    $('#home-draft').replaceChildren(...[...files.values()].filter((tab) => tab.draftText).map((tab) => h('div', { class: 'home-draft-card' },
      h('div', null, h('strong', null, fileName(tab.doc)), h('span', null, tab.durable ? '草稿可在本机恢复' : '当前草稿尚未写入本机')),
      h('button', { class: 'btn', type: 'button', onClick: () => activateTab(tab.id) }, '继续编辑'))));
  }

  async function revealLocal(item, folder = false) {
    if (!await LocalFiles.reveal(item.path, folder).catch(() => false)) toast(folder ? '找不到这个文件夹。' : '找不到这个文件。');
  }
  async function refreshLocalFolder() {
    const folder = homeFolder();
    if (!folder) return;
    const revision = ++folderRevision;
    const result = await LocalFiles.list(folder.path).catch(() => false);
    if (revision !== folderRevision || folder !== homeFolder()) return;
    folderContents = result;
    if (S.home) renderLocalHomeFiles();
  }
  function browseLocalFolder(trail) {
    localTrail = trail;
    Object.assign(HOME, { view: 'disk', query: '', sort: 'name' });
    folderContents = null;
    renderHome();
    void refreshLocalFolder();
  }
  async function pinLocalFolder(previous) {
    try {
      const folder = await LocalFiles.pin(previous?.directory || localDirectory());
      if (!folder) return;
      localLibrary.pins = localLibrary.pins.filter(({key}) => key !== folder.key && key !== previous?.key);
      localLibrary.pins.push(folder);
      persistLocalLibrary();
      browseLocalFolder([folder]);
    } catch { toast('无法打开这个文件夹。'); }
  }
  function renderLocalHome() {
    const folder = homeFolder();
    $('#home-navigation').replaceChildren(
      h('nav', { class: 'home-nav-group', 'aria-label': '文件' }, homeNavButton('最近文件', 'clock', !folder, () => selectLibrary('recent'))),
      h('nav', { class: 'home-nav-group home-folder-group', 'aria-label': '常用文件夹' },
        h('div', { class: 'home-nav-heading' }, h('span', null, '常用文件夹'), h('button', {
          class: 'btn btn-icon btn-ghost btn-sm', type: 'button', 'aria-label': '固定文件夹', title: '固定文件夹', onClick: () => pinLocalFolder(),
        }, ic('plus'))),
        localLibrary.pins.map((pin) => h('div', { class: 'home-folder-row', title: pin.path },
          homeNavButton(pin.name, 'nfile', localTrail[0]?.key === pin.key, () => browseLocalFolder([pin])),
          moreBtn(() => [
            ['在资源管理器中打开', () => revealLocal(pin, true)],
            ['重新定位…', () => pinLocalFolder(pin)],
            ['取消固定', () => {
              localLibrary.pins = localLibrary.pins.filter(({key}) => key !== pin.key);
              persistLocalLibrary();
              if (localTrail[0]?.key === pin.key) selectLibrary('recent'); else renderHome();
            }],
          ], '文件夹操作 · ' + pin.name)))),
      h('div', { class: 'home-nav-footer' },
        h('button', { class: 'home-nav-btn', type: 'button', 'aria-haspopup': 'menu', onClick: (e) => popMenu(e.currentTarget, [
          ['导出应用数据备份…', exportBackup], ['导入应用数据备份…', () => $('#import-input').click()],
        ]) }, ic('document'), h('span', null, '备份'))));
    $('#home-section-title').textContent = folder?.name || '最近文件';
    $('#home-search').placeholder = '搜索文件名';
    $('#home-search').setAttribute('aria-label', '搜索文件名');
    $('#home-search').value = HOME.query;
    $('#home-sort').querySelector('option[value="recent"]').hidden = !!folder;
    $('#home-sort').value = HOME.sort;
    $('#home-filters').classList.remove('hidden');
    renderLocalHomeFiles();
  }
  function renderLocalHomeFiles() {
    const body = $('#home-files'), folder = homeFolder();
    recentPreviewObserver?.disconnect();
    const cards = !folder && localLibrary.recentView === 'cards';
    const toggle = $('#home-layout-toggle'), viewLabel = cards ? '切换到列表视图' : '切换到缩略图视图';
    toggle.classList.toggle('hidden', !!folder);
    toggle.replaceChildren(ic(cards ? 'listView' : 'grid'));
    toggle.title = viewLabel; toggle.setAttribute('aria-label', viewLabel);
    const controls = folder ? h('div', { class: 'home-disk-path' },
      localTrail.length > 1 ? h('button', { class: 'btn btn-sm', type: 'button', onClick: () => browseLocalFolder(localTrail.slice(0, -1)) }, '返回上级') : null,
      h('span', { class: 'cap', title: folder.path }, folder.path),
      h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => revealLocal(folder, true) }, '在资源管理器中打开')) : null;
    const source = folder ? folderContents : localLibrary.recent;
    const query = HOME.query.trim().toLocaleLowerCase();
    const sort = HOME.sort === 'name' ? (a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true })
      : HOME.sort === 'updated' ? (a, b) => b.modified - a.modified : (a, b) => (b.opened || 0) - (a.opened || 0);
    const items = (source || []).filter((item) => item.name.toLocaleLowerCase().includes(query))
      .sort((a, b) => Number(!!b.folder) - Number(!!a.folder) || sort(a, b));
    $('#home-filters').classList.toggle('hidden', !source?.length && !query);
    if (!items.length) {
      const label = source === null ? '正在读取文件夹…' : source === false ? '文件夹不可用'
        : query ? '找不到匹配的文件' : folder ? '这个文件夹里还没有唛头文件' : '还没有最近文件';
      const action = query ? clearHomeSearchButton()
        : source === false ? h('button', { class: 'btn', type: 'button', onClick: () => browseLocalFolder(localTrail) }, '重新读取')
        : source === null || folder ? null
        : h('button', { class: 'btn', type: 'button', onClick: chooseProject }, ic('nfile'), '打开文件…');
      body.replaceChildren(...[controls, h('div', { class: 'home-empty' }, ic('document'), h('strong', { role: 'status' }, label), action)].filter(Boolean));
      return;
    }
    if (cards) { body.replaceChildren(renderRecentCards(items)); return; }
    const table = h('div', { class: 'home-file-table' },
      h('div', { class: 'home-file-grid home-table-head', 'aria-hidden': 'true' }, h('span', null, '名称'), h('span', null, '所在位置'), h('span', null, '修改时间'), h('span')),
      items.map((item) => localFileRow(item, !folder)));
    body.replaceChildren(...[controls, table].filter(Boolean));
  }
  function localFileActions(item, recent) {
    return [
      [item.folder ? '在资源管理器中打开' : '在资源管理器中显示', () => revealLocal(item, !!item.folder)],
      ...(recent ? [
        ['重新定位…', () => relocateRecentFile(item)],
        ['从最近文件移除', () => {
          localLibrary.recent = localLibrary.recent.filter(({key}) => key !== item.key);
          persistLocalLibrary(); renderLocalHomeFiles();
        }],
      ] : []),
    ];
  }
  function localFileRow(item, recent) {
    const location = item.directory.split(/[\\/]/).filter(Boolean).slice(-2).join('\\') || item.directory;
    const actions = () => localFileActions(item, recent);
    const menu = moreBtn(actions, '文件操作 · ' + item.name);
    return h('div', { class: 'home-file-grid home-file-row', onContextMenu: (e) => { e.preventDefault(); popMenu(menu, actions()); } },
      h('button', { class: 'home-file-open', type: 'button', onClick: () => item.folder
        ? browseLocalFolder([...localTrail, item]) : openNativeFile(item.path) }, ic(item.folder ? 'nfile' : 'document'),
        h('span', { class: 'home-file-text' }, h('strong', null, item.name))),
      h('span', { class: 'home-file-location', title: item.directory }, location),
      h('time', null, item.modified ? fmtTime(item.modified) : '—'), menu);
  }

  let recentPreviewObserver = null, recentPreviewQueue = Promise.resolve();
  function renderRecentCards(items) {
    const previews = new Map();
    recentPreviewObserver = new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const file = previews.get(target);
        previews.delete(target);
        recentPreviewQueue = recentPreviewQueue.then(() => loadRecentPreview(target, file)).catch(() => {});
      }
    }, { rootMargin: '120px' });
    return h('div', { class: 'home-card-grid' }, items.map((item) => {
      const thumb = h('span', { class: 'home-card-preview', 'aria-hidden': 'true' }, ic('document'));
      previews.set(thumb, item);
      recentPreviewObserver.observe(thumb);
      const actions = () => localFileActions(item, true), menu = moreBtn(actions, '文件操作 · ' + item.name);
      return h('div', { class: 'home-card', onContextMenu: (e) => { e.preventDefault(); popMenu(menu, actions()); } },
        h('button', { class: 'home-card-open', type: 'button', 'aria-label': item.name, title: item.path, onClick: () => openNativeFile(item.path) }, thumb,
          h('span', { class: 'home-card-title' }, item.name),
          h('time', null, item.modified ? fmtTime(item.modified) : '—')), menu);
    }));
  }

  async function loadRecentPreview(target, item) {
    if (!target.isConnected || !S.home) return;
    let url = await LocalFiles.thumbnail(item.path);
    if (!url && target.isConnected && S.home) {
      const file = await LocalFiles.read(item.path), doc = prepareDoc(parseProject(file.text));
      const index = doc.boards.findIndex(boardHasContent);
      if (index < 0) return;
      const board = doc.boards[index], { w, h: height } = board.mark;
      if (!(w > 0 && height > 0)) return;
      const scale = Math.min(328 / w, 192 / height);
      const paper = h('div', { style: `position:relative;overflow:hidden;background:#fff;width:${w * scale}px;height:${height * scale}px` });
      const cover = h('div', { style: 'width:360px;height:224px;display:grid;place-items:center;background:#eeedeb;' }, paper);
      const scratch = h('div', { style: 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none' }, cover);
      document.body.appendChild(scratch);
      let markup;
      try {
        M.renderMark(board, { ...dataCtx(index, doc), k: scale, u: 'px', sn: M.serial(doc.lay, 0), total: previewBoxCount(doc) }, paper);
        await document.fonts.ready;
        M.fitTexts(paper);
        markup = cover.outerHTML;
      } finally { scratch.remove(); }
      if (target.isConnected && S.home) url = await LocalFiles.thumbnail(item.path, { modified: file.modified, markup });
    }
    if (url && target.isConnected) target.replaceChildren(h('img', { src: url, alt: '', draggable: 'false' }));
  }

  function clearHomeSearchButton() {
    return h('button', { class: 'btn', type: 'button', onClick: () => {
      const search = $('#home-search');
      search.value = HOME.query = '';
      renderHomeFiles();
      (search.getClientRects().length ? search : $('#home-title')).focus();
    } }, '清除搜索');
  }
  function renderHomeFiles() {
    if (LocalFiles) { renderLocalHomeFiles(); return; }
    const body = $('#home-files');
    if (HOME.view === 'trash') {
      body.replaceChildren(trashSection('templates', renderHome, true));
      return;
    }
    const all = Object.values(Store.data.templates), query = HOME.query.trim().toLocaleLowerCase();
    $('#home-filters').classList.toggle('hidden', !all.length && !query);
    let docs = all.filter((doc) => {
      const folder = fileFolder(doc);
      if (HOME.view === 'folder' && folder?.id !== HOME.folder) return false;
      if (HOME.view === 'loose' && folder) return false;
      const specs = [doc.data?.spec, ...docBoards(doc).map((board) => board.data?.spec)];
      return !query || [fileName(doc), folder?.name, ...specs.flatMap((spec) => [spec?.item, spec?.title])].join(' ').toLocaleLowerCase().includes(query);
    });
    const updated = (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0);
    docs.sort(HOME.sort === 'name' ? (a, b) => fileName(a).localeCompare(fileName(b), 'zh-CN', { numeric: true })
      : HOME.sort === 'updated' ? updated : (a, b) => (HOME.recent[b.id] || 0) - (HOME.recent[a.id] || 0) || updated(a, b));
    if (HOME.view === 'recent' && !query) docs = docs.slice(0, 18);
    if (!docs.length) {
      const heading = query ? '找不到匹配的文件' : all.length ? '这里还没有文件' : '还没有唛头文件';
      const action = query ? clearHomeSearchButton()
        : all.length ? h('button', { class: 'btn', type: 'button', onClick: () => selectLibrary('all') }, '查看所有文件')
        : h('button', { class: 'btn', type: 'button', onClick: chooseProject }, ic('nfile'), '打开文件…');
      body.replaceChildren(h('div', { class: 'home-empty' }, ic('document'), h('strong', { role: 'status' }, heading), action));
      return;
    }
    body.replaceChildren(h('div', { class: 'home-file-table' },
      h('div', { class: 'home-file-grid home-table-head', 'aria-hidden': 'true' }, h('span', null, '名称'), h('span', null, '位置'), h('span', null, '修改时间'), h('span')),
      ...docs.map(fileRow)));
  }

  function fileRow(doc) {
    const boards = docBoards(doc), mark = boards[0].mark;
    const detail = [doc.data?.spec && specName(doc.data.spec), boards.length > 1 ? boards.length + ' 面' : mark.w + ' × ' + mark.h + ' mm'].filter(Boolean).join(' · ');
    const location = fileFolder(doc)?.name || '未归类';
    return h('div', { class: 'home-file-grid home-file-row' },
      h('button', { class: 'home-file-open', type: 'button', onClick: () => openDoc(doc) }, ic('document'),
        h('span', { class: 'home-file-text' }, h('strong', null, fileName(doc)), h('span', null, detail))),
      h('span', { class: 'home-file-location', title: location }, location),
      h('time', null, doc.updatedAt ? fmtTime(doc.updatedAt) : '—'),
      moreBtn(() => [
        ['重命名…', () => nameForm('重命名唛头', '文件名', fileName(doc), (name) => updateFileMeta(doc, { name }))],
        ['复制一份', async () => { const copy = { ...M.clone(doc), id: 't' + M.uid(), name: copyName(doc.name) }; await Store.put('templates', copy); renderHome(); toast('已创建副本'); }],
        ['移到文件夹…', () => moveFile(doc)],
        ['导出唛头文件…', () => exportProject(doc)],
        ['移到回收站', () => trashFile(doc), 'danger'],
      ], '文件操作 · ' + fileName(doc)));
  }

  function nameForm(title, label, initial, save) {
    openModal((modal) => {
      const input = h('input', { class: 'inp', required: true, maxlength: 100, value: initial });
      const status = h('p', { class: 'home-form-status', role: 'status' });
      const submit = h('button', { class: 'btn btn-primary', type: 'submit' }, '保存');
      modal.appendChild(h('form', { class: 'home-form', onSubmit: async (e) => {
        e.preventDefault();
        const name = input.value.trim();
        if (!name) { status.textContent = '请输入' + label; input.focus(); return; }
        submit.disabled = true;
        try { await save(name); closeModal(); }
        catch (error) { status.textContent = error.message; submit.disabled = false; }
      } }, h('h2', null, title), h('label', { class: 'field' }, h('span', null, label), input), status,
        h('div', { class: 'home-form-actions' }, h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'), submit)));
    });
  }

  function editFolder(folder) {
    nameForm(folder ? '重命名文件夹' : '新建文件夹', '文件夹名称', folder?.name || '', async (name) => {
      if (folders().some((item) => item.id !== folder?.id && item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) throw Error('已经有同名文件夹。');
      const id = folder?.id || 'f' + M.uid();
      await Store.put('folders', { id, name });
      selectLibrary('folder', id);
    });
  }

  async function deleteFolder(folder) {
    if (Object.values(Store.data.templates).some((doc) => doc.folderId === folder.id)) {
      toast('先把这个文件夹里的唛头移走。');
      return;
    }
    if (!confirm('删除空文件夹“' + folder.name + '”？')) return;
    try {
      await Store.flush();
      await Store.req('DELETE', 'api/folders/' + folder.id);
      delete Store.data.folders[folder.id];
      Store.cache(); renderHome(); toast('已删除文件夹');
    } catch (e) { toast('暂时无法删除文件夹，请刷新后重试。'); }
  }

  function moveFile(doc) {
    openModal((modal) => {
      const select = h('select', { class: 'inp' }, [''].concat(folders().map((folder) => folder.id)).map((id) => h('option', {
        value: id, selected: id === (fileFolder(doc)?.id || ''),
      }, id ? Store.data.folders[id].name : '未归类')));
      modal.appendChild(h('form', { class: 'home-form', onSubmit: async (e) => {
        e.preventDefault();
        e.submitter.disabled = true;
        await updateFileMeta(doc, { folderId: select.value || null });
        closeModal(); toast('已移动唛头');
      } }, h('h2', null, '移动唛头'), h('label', { class: 'field' }, h('span', null, '目标文件夹'), select),
        h('div', { class: 'home-form-actions' }, h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'),
          h('button', { class: 'btn btn-primary', type: 'submit' }, '移动'))));
    });
  }

  async function updateFileMeta(doc, patch) {
    const saved = Store.data.templates[doc.id];
    if (!saved) return;
    await Store.put('templates', { ...saved, ...patch });
    const tab = currentFile(doc) ? captureActiveTab() : files.get(doc.id);
    if (tab) {
      Object.assign(tab.doc, patch);
      if (tab.savedSnap) tab.savedSnap = JSON.stringify({ ...JSON.parse(tab.savedSnap), ...patch });
      tab.lastSnap = JSON.stringify({ ...JSON.parse(tab.lastSnap), ...patch });
      if (currentFile(doc)) { S.savedSnap = tab.savedSnap; lastSnap = tab.lastSnap; }
      persistDraft(tab, JSON.stringify(tab.doc)); persistWorkspace(); renderSaveState();
    }
    renderHome();
  }

  async function trashFile(doc) {
    if (S.closingFile || !confirm('将“' + fileName(doc) + '”移到回收站？')) return;
    S.closingFile = true;
    try {
      const tab = files.get(doc.id);
      if (tab && !await confirmTabRemoval(tab)) return;
      await Store.del('templates', doc.id);
      if (tab) removeFileTab(tab);
      renderHome(); toast('已移到回收站');
    } finally { S.closingFile = false; }
  }

  function downloadFile(name, contents) {
    const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
    const a = h('a', { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const PROJECT_FORMAT = 'cartonly-document';
  function projectDocument(source, specId) {
    const doc = normDoc(M.clone(source), 0);
    if (!doc.data) { doc.data = snapshotData(specId); refreshBoardSpecs(doc); }
    const rows = doc.lay?.batch?.rows || [];
    rows.forEach((row) => { const spec = batchSpec(row); if (spec) row.spec = M.clone(spec); });
    delete doc.folderId; delete doc.updatedAt;
    return doc;
  }
  const encodeProject = (doc) => JSON.stringify({ format: PROJECT_FORMAT, version: 1, document: doc });
  async function exportProject(source = S.doc) {
    if (moduleBlocked()) return;
    if (S.editingId) endEdit();
    const doc = projectDocument(source, source === S.doc ? S.specId : null);
    const name = fileName(doc), contents = encodeProject(doc);
    try {
      if (DESK && window.cartonly.saveProject) {
        const result = await window.cartonly.saveProject(name, contents);
        if (result.ok) toast('已导出唛头文件');
      } else downloadFile(name + '.cartonly', contents);
    } catch (e) { toast('唛头文件导出失败'); }
  }

  function parseProject(text, forLibrary = true) {
    const file = JSON.parse(text.replace(/^\uFEFF/, ''));
    if (file?.format !== PROJECT_FORMAT || file.version !== 1) throw Error('请选择 Cartonly 唛头文件（.cartonly）。');
    const doc = file.document;
    if (!isObj(doc) || typeof doc.name !== 'string' || !Array.isArray(doc.boards) || !doc.boards.length) throw Error('唛头文件内容不完整。');
    for (const board of doc.boards) {
      if (!isObj(board?.mark) || ![board.mark.w, board.mark.h].every((n) => Number.isFinite(n) && n > 0) || !Array.isArray(board.els)) throw Error('唛头尺寸或画板无效。');
      for (const el of board.els) {
        if (!isObj(el) || !Object.hasOwn(KIND, el.type) || ![el.x, el.y, el.w, el.h].every(Number.isFinite)) throw Error('唛头里有无法打开的元素。');
        if (typeof el.id !== 'string' || !el.id) el.id = M.uid();
        if (el.type === 'svg') el.markup = M.sanitizeSvg(el.markup).markup;
        if (el.type === 'image') {
          const embeddedImage = (src) => typeof src === 'string' && /^data:image\//i.test(src);
          if (el.src && !embeddedImage(el.src)) delete el.src;
          if (Array.isArray(el.vary?.rows)) el.vary.rows = el.vary.rows.filter((row) => embeddedImage(row?.src));
        }
      }
    }
    if (forLibrary || typeof doc.id !== 'string' || !doc.id) doc.id = 't' + M.uid();
    delete doc.updatedAt;
    delete doc.deletedAt;
    delete doc.folderId;
    if (forLibrary) {
      doc.folderId = S.home && HOME.view === 'folder' ? HOME.folder : null;
      if (Object.values(Store.data.templates).some((saved) => saved.name === doc.name)) doc.name = copyName(doc.name);
    }
    return doc;
  }

  function tabForProject(path) {
    const key = localPathKey(path);
    return [...files.values()].find((tab) => tab.project?.key === key);
  }
  async function readNativeFile(path) {
    const { text, ...project } = await LocalFiles.read(path);
    const doc = parseProject(text, false);
    project.documentId = doc.id;
    doc.name = project.name;
    return { project, doc };
  }
  async function openNativeFile(path) {
    if (moduleBlocked()) return null;
    const opened = tabForProject(path);
    if (opened) { activateTab(opened.id); return opened; }
    try {
      const { project, doc } = await readNativeFile(path);
      if (moduleBlocked()) return null;
      const existing = tabForProject(project.path);
      if (existing) { activateTab(existing.id); return existing; }
      if (files.has(doc.id)) doc.id = 't' + M.uid();
      const tab = makeFileTab(doc, '', { project });
      tab.savedSnap = tab.lastSnap;
      files.set(tab.id, tab);
      activateTab(tab.id);
      return tab;
    } catch (error) {
      toast(error instanceof SyntaxError ? '无法读取这个唛头文件。' : '无法打开唛头，请检查文件位置和内容。');
      return null;
    }
  }
  async function openNativeFiles(paths) {
    for (const path of paths) await openNativeFile(path);
  }
  async function relocateRecentFile(item) {
    try {
      const [path] = await LocalFiles.choose(item.directory, false);
      if (!path) return;
      const tab = await openNativeFile(path);
      if (tab && tab.project.key !== item.key) {
        localLibrary.recent = localLibrary.recent.filter(({key}) => key !== item.key);
        persistLocalLibrary();
      }
    } catch { toast('无法打开文件选择窗口。'); }
  }
  async function chooseProject() {
    if (moduleBlocked()) return;
    if (!LocalFiles) { $('#project-input').click(); return; }
    try { await openNativeFiles(await LocalFiles.choose(localDirectory())); }
    catch { toast('无法打开文件选择窗口。'); }
  }
  $('#project-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const doc = parseProject(await file.text());
      if (moduleBlocked()) return;
      startDocument(doc, true);
      toast('已打开唛头，保存后会加入文件库。');
    } catch (error) { toast(error instanceof SyntaxError ? '无法读取这个唛头文件。' : error.message); }
  });

  async function exportBackup() {
    const name = `唛头备份-${new Date().toISOString().slice(0, 10)}`;
    const contents = JSON.stringify(Store.data, null, 2);
    if (DESK && window.cartonly.saveBackup) {
      try {
        const result = await window.cartonly.saveBackup(name, contents);
        if (result.ok) toast('已导出备份');
      } catch {
        toast('备份导出失败');
      }
      return;
    }
    downloadFile(name + '.json', contents);
  }
  $('#import-input').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    e.target.value = '';
    try {
      const d = JSON.parse(await f.text());
      if (!d || !STORE_COLLECTIONS.some((k) => isObj(d[k]))) throw Error('请选择备份文件');
      const parts = STORE_COLLECTIONS.map((k) => [k, Object.values(d[k] || {})]);
      if (!confirm('导入 ' + Object.keys(d.templates || {}).length + ' 个唛头、' + Object.keys(d.folders || {}).length + ' 个文件夹及其余备份资料？相同编号的资料会更新。')) return;
      for (const [collection, items] of parts) for (const item of items) await Store.put(collection, item);
      modCache = null;
      renderSpecSelect(); renderAll(); toast('导入完成');
    } catch (er) { toast('文件内容不对，没有导入。'); }
  });
  function startFromTemplate(starter) {
    if (moduleBlocked()) return;
    const doc = newDoc(starter);
    if (S.home && HOME.view === 'folder') doc.folderId = HOME.folder;
    closeModal();
    startDocument(doc, true, { panel: starter.blank ? 'elements' : 'layers' });
  }
  function openNewModal() {
    if (moduleBlocked()) return;
    openModal((m) => {
      m.classList.add('modal-wide', 'template-picker');
      const title = h('h2', { class: 'title' }, '选择唛头模板');
      const grid = h('div', { class: 'template-grid' });
      const maintenance = h('div', { class: 'template-maintenance' });
      const search = h('input', { class: 'inp', type: 'search', 'aria-label': '搜索模板', placeholder: '搜索模板名称或尺寸', onInput: draw });
      const normalizeSearch = (value) => value.trim().toLocaleLowerCase().replace(/\s/g, '').replace(/(\d)[×*x](?=\d)/g, '$1×');
      function draw() {
        const hadSearchFocus = document.activeElement === search;
        grid.replaceChildren();
        maintenance.replaceChildren();
        const query = normalizeSearch(search.value);
        const templates = libraryStarters().map((entry) => ({ entry, starter: asStarter(entry) }));
        templates.forEach(({ entry: ls, starter: st }) => {
          const d0 = newDoc(st);
          const name = `${ls.title} · ${d0.mark.w}×${d0.mark.h}`;
          if (query && !normalizeSearch(name).includes(query)) return;
          const prev = h('span', { class: 'mod-prev', 'aria-hidden': 'true' });
          const acts = h('div', { class: 'mod-acts' },
            iconBtn('edit', '编辑模板 · ' + ls.title, () => editStarterFromPicker(ls, null), 'btn-sm'),
            iconBtn('trash', '删除模板 · ' + ls.title, () => deleteLibraryItem('starters', ls, draw), 'btn-sm'));
          grid.appendChild(h('div', { class: 'mod template-card' },
            h('button', { class: 'template-choose', type: 'button', onClick: () => startFromTemplate(st) },
              prev, h('span', { class: 'mod-t' }, name)),
            acts));
          requestAnimationFrame(() => {
            if (!prev.isConnected || !prev.clientWidth) return;
            // 用和“新建”完全相同的方式生成，预览才和新建出来的一样
            const d = d0, mk = d.mark;
            const k = Math.min((prev.clientWidth - 10) / mk.w, (prev.clientHeight - 8) / mk.h);
            const pg = h('span', { class: 'template-preview-paper', style: `width:${mk.w * k}px;height:${mk.h * k}px` });
            prev.appendChild(pg);
            const demo = !ls.modified && ls.base?.demo;
            const ns = M.renderMark(d, { ...dataCtx(null, d), ...(demo ? { vars: demo } : {}), sn: M.serial(d.lay, 0), total: 1, k, u: 'px', editor: true, preview: true }, pg);
            M.measureText(d, ns, k);
            M.fitTexts(pg);
          });
        });
        if (!grid.children.length) add(grid, h('div', { class: 'template-empty' }, h('p', { class: 'cap', role: 'status' }, query ? '没有匹配的模板' : '还没有模板'),
          query ? h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { search.value = ''; draw(); search.focus(); } }, '清除搜索') : null));
        // 已隐藏的内置模板
        const hid = libraryStarters(true).filter((x) => x.hidden);
        if (hid.length) {
          const hl = h('div', { class: 'list', style: 'gap:4px' });
          hid.forEach((ls) => hl.appendChild(h('div', { class: 'row-item', style: 'cursor:default' }, h('span', { class: 'kind' }, '模板'), h('div', { class: 'row-main' }, h('span', { class: 'row-t' }, ls.title)),
            h('button', { class: 'btn btn-sm', type: 'button', onClick: async () => { await resetBuiltinStarter(ls); draw(); } }, '找回'),
            h('button', { class: 'btn btn-sm btn-danger', type: 'button', onClick: () => deleteLibraryItem('starters', ls, draw) }, '删除'))));
          add(maintenance, h('div', { class: 'sec' }, h('span', { class: 'lbl' }, `已隐藏（${hid.length}）`), hl));
        }
        // 已删除的模板（回收站）
        const tsec = trashSection('starters', draw);
        if (Object.keys((Store.data.trash || {}).starters || {}).length) add(maintenance, tsec);
        if (m.open && !hadSearchFocus && !m.contains(document.activeElement)) search.focus({ preventScroll: true });
      }
      add(m, h('div', { class: 'modal-h' }, title, h('button', { class: 'btn btn-ghost', type: 'button', onClick: closeModal }, '关闭')), search, grid,
        h('div', { class: 'row wrap' },
          h('button', { class: 'btn', type: 'button', onClick: () => editStarterFromPicker(null, null) }, ic('plus'), '新建模板'),
          h('button', { class: 'btn', type: 'button', disabled: !(S.hasFile && S.doc.els.length), title: '用现在画板上的唛头（尺寸和全部元素）做一个模板', onClick: () => editStarterFromPicker(null, S.doc) }, ic('copy'), '把当前唛头存为模板')),
        maintenance);
      draw();
    });
  }
  function editStarterFromPicker(template, source) {
    const returnHome = S.home;
    closeModal(); showEditor(); enterStarterEdit(template, source);
    if (S.moduleEdit) S.moduleEdit.returnHome = returnHome;
  }

  function captureActiveTab() {
    const tab = activeTab();
    if (!tab || S.moduleEdit || tab.id !== S.doc?.id) return null;
    Object.assign(tab, { doc: S.doc, savedSnap: S.savedSnap, lastSnap, undo: H.undo, redo: H.redo });
    viewKeys.forEach((key) => { tab.view[key] = S[key]; });
    if (!S.home) {
      if (S.mode === 'design') tab.camera = readCanvasCamera();
      else tab.scroll = { x: stage.scrollLeft, y: stage.scrollTop };
    }
    return tab;
  }

  function persistWorkspace() {
    return workspaceStore.writeSession({
      active: S.activeFile,
      tabs: [...files.values()].map((tab) => ({
        id: tab.id, draft: !!tab.draftText, board: curBoard(tab.doc).id,
        project: tab.project,
        specId: tab.view.specId, mode: tab.view.mode, panel: tab.view.leftTab,
        zoom: tab.view.zoom, autoFit: tab.view.autoFit, sheetZoom: tab.view.sheetZoom, scroll: tab.scroll, camera: tab.camera, allFieldsOpen: tab.view.allFieldsOpen,
      })),
    });
  }

  function persistDraft(tab, text) {
    const draft = text === tab.savedSnap ? '' : text;
    if (tab.draftText === draft) return;
    tab.draftText = draft;
    const revision = (tab.draftRevision || 0) + 1;
    tab.draftRevision = revision;
    const write = workspaceStore.writeDraft(tab.id, draft);
    tab.durable = !draft || write.mirrored;
    write.done.then((ok) => {
      if (!ok || tab.draftRevision !== revision || files.get(tab.id) !== tab) return;
      tab.durable = true;
      workspaceStore.clearMirror(tab.id);
      persistWorkspace();
    });
  }

  function makeFileTab(source, saved, state = {}) {
    const doc = prepareDoc(source);
    const boardIndex = doc.boards.findIndex((board) => board.id === state.board);
    if (boardIndex >= 0) doc._bi = boardIndex;
    const raw = JSON.stringify(doc);
    return {
      id: doc.id, doc, savedSnap: saved, lastSnap: raw, project: state.project || null, undo: [], redo: [], scroll: state.scroll || null, camera: state.camera || null,
      view: {
        specId: doc.data ? doc.data.specId || null : state.specId || null,
        mode: state.mode === 'layout' ? 'layout' : 'design',
        leftTab: state.panel || 'layers', zoom: state.zoom || null, autoFit: state.autoFit ?? !state.camera, sheetZoom: state.sheetZoom || null,
        tool: 'select', sel: [], enteredGroup: null, showTok: false, scaleMode: false,
        collapsedBoards: new Set(), allFieldsOpen: state.allFieldsOpen !== false,
      },
    };
  }

  function useFileTab(tab) {
    S.activeFile = tab.id;
    S.hasFile = true;
    S.doc = tab.doc;
    S.savedSnap = tab.savedSnap;
    lastSnap = tab.lastSnap;
    H.undo = tab.undo; H.redo = tab.redo;
    Object.assign(S, tab.view, {
      editingId: null, newTextId: null, textSel: null, hoverId: null, cropId: null,
      drag: null, lastDown: null, tcell: null, spaceDown: false, alt: false, domIssues: [], domIssuesSig: null,
    });
    if (!S.zoom) S.zoom = 4;
    if (!S.sheetZoom) S.sheetZoom = 0.5;
    modCache = null;
    setTool(S.tool || 'select');
    syncModeView();
  }

  function finishCurrentTab() {
    clearTimeout(cpT);
    cancelAnimationFrame(zoomRaf); zoomRaf = 0; zoomReq = null;
    cancelCanvasPointerDrag();
    finishTableCellEdit();
    if (S.editingId) endEdit();
    if (S.hasFile) { checkpoint(); keepDraft(); }
  }

  function activateTab(id) {
    const tab = files.get(id);
    if (!tab || moduleBlocked()) return;
    if (S.activeFile === id && !S.home) { rememberFile(id); return; }
    const scroll = tab.scroll, camera = tab.camera;
    if (S.activeFile !== id) finishCurrentTab();
    setHomeScreen(false);
    useFileTab(tab); renderAll();
    if (S.mode === 'design') {
      if (S.autoFit || !camera) fitZoom();
      else restoreCanvasCamera(camera);
    } else if (scroll) { stage.scrollLeft = scroll.x; stage.scrollTop = scroll.y; }
    else fitSheet();
    rememberFile(id); savePrefs();
  }

  function showNoFile() {
    S.activeFile = null;
    S.hasFile = false;
    S.mode = 'design';
    H.undo = []; H.redo = []; S.sel = [];
    S.doc = prepareDoc(newDoc());
    S.savedSnap = ''; lastSnap = snap();
    syncModeView();
  }

  const fileNameSegments = new Intl.Segmenter('zh', { granularity: 'grapheme' });
  function fileTabLabel(name) {
    const suffixStart = [...fileNameSegments.segment(name)].at(-5)?.index ?? 0;
    const prefix = name.slice(0, suffixStart), suffix = name.slice(suffixStart);
    return h('span', { class: 'file-tab-label', 'aria-hidden': 'true' },
      h('span', { class: 'file-tab-prefix' }, prefix), h('span', { class: 'file-tab-suffix' }, suffix));
  }
  let tabsRenderKey = '';
  function renderFileTabs() {
    const selected = S.home ? null : S.activeFile;
    const list = $('#file-tabs'), home = $('#btn-home'), opened = [...files.values()];
    const labels = opened.map((tab) => [tab.id, fileName(tab.doc), !!tab.draftText, tab.project?.path]);
    const key = JSON.stringify([selected, labels, !!S.moduleEdit]);
    if (key === tabsRenderKey) return;
    tabsRenderKey = key;
    home.classList.toggle('on', S.home);
    if (S.home) home.setAttribute('aria-current', 'page'); else home.removeAttribute('aria-current');
    list.replaceChildren(...opened.map((tab) => {
      const name = fileName(tab.doc), on = selected === tab.id;
      return h('div', { class: 'file-tab' + (on ? ' on' : '') },
        h('button', { class: 'file-tab-main', type: 'button', role: 'tab', 'aria-label': name,
          'aria-description': tab.draftText ? '有未保存的修改' : null,
          'data-tip': tab.project?.path || name, 'aria-selected': String(on), 'data-file-tab': tab.id, onClick: () => focusFileTab(tab.id) },
          ic('document'), fileTabLabel(name), tab.draftText ? h('span', { class: 'file-tab-dot', 'aria-hidden': 'true', title: '有未保存的修改' }) : null),
        h('button', { class: 'file-tab-close', type: 'button', title: '关闭 ' + name, 'aria-label': '关闭 ' + name,
          onClick: () => closeFileTab(tab) }, '×'));
    }));
    const active = list.querySelector('.file-tab.on');
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function confirmFileSwitch(tab) {
    return new Promise((resolve) => {
      const dialog = h('dialog', { class: 'modal home-switch-dialog', id: 'file-switch-dialog', 'aria-labelledby': 'file-switch-title' },
        h('h2', { id: 'file-switch-title' }, '保存未保存的修改？'),
        h('p', null, '“' + fileName(tab.doc) + '”还有未保存的修改。'),
        h('form', { method: 'dialog', class: 'home-form-actions' },
          h('button', { class: 'btn', type: 'submit', value: 'cancel', autofocus: true }, '取消'),
          h('button', { class: 'btn', type: 'submit', value: 'discard' }, '放弃修改'),
          h('button', { class: 'btn btn-primary', type: 'submit', value: 'save' }, '保存并关闭')));
      dialog.addEventListener('close', () => { resolve(dialog.returnValue); dialog.remove(); }, { once: true });
      document.body.appendChild(dialog); dialog.showModal();
    });
  }

  async function confirmTabRemoval(tab) {
    if (S.activeFile === tab.id) finishCurrentTab();
    if (tab.saveJob) await tab.saveJob;
    if (!tab.draftText) return true;
    const answer = await confirmFileSwitch(tab);
    return answer === 'discard' || (answer === 'save' && await saveFileTab(tab));
  }

  function removeFileTab(tab) {
    const ids = [...files.keys()], index = ids.indexOf(tab.id), next = ids[index + 1] || ids[index - 1];
    files.delete(tab.id);
    tab.draftRevision = (tab.draftRevision || 0) + 1;
    const deleteDraft = workspaceStore.writeDraft(tab.id, '');
    deleteDraft.done.then((ok) => { if (ok && !files.has(tab.id)) workspaceStore.clearMirror(tab.id); });
    if (S.activeFile === tab.id) {
      if (next && !S.home) activateTab(next);
      else {
        setHomeScreen(true);
        if (next) useFileTab(files.get(next)); else showNoFile();
        renderAll();
      }
    } else { renderFileTabs(); renderHome(); }
    savePrefs();
  }

  async function closeFileTab(tab) {
    if (moduleBlocked() || S.closingFile) return;
    S.closingFile = true;
    try { if (await confirmTabRemoval(tab)) removeFileTab(tab); }
    finally { S.closingFile = false; }
  }

  function saveDoc() {
    finishTableCellEdit({ redraw: true });
    if (S.moduleEdit) return saveModuleEdit(false);
    if (!S.hasFile) return;
    const name = String((S.home ? S.doc.name : $('#file-name').value) || '').trim() || UNTITLED;
    if (S.editingId) endEdit();
    S.doc.name = name;
    checkpoint();
    return saveFileTab(captureActiveTab());
  }

  function saveFileTab(tab, saveAs = false) {
    if (!tab) return false;
    if (!tab.saveJob) tab.saveJob = (LocalFiles ? commitLocalFile(tab, saveAs) : commitFileTab(tab)).finally(() => { tab.saveJob = null; });
    return tab.saveJob;
  }

  async function commitLocalFile(tab, saveAs) {
    const original = JSON.stringify(tab.doc);
    const doc = projectDocument(tab.doc, tab.view.specId);
    const options = {
      project: tab.project?.path, revision: tab.project?.revision, documentId: tab.project?.documentId, name: fileName(doc),
      chooseLocation: saveAs, directory: tab.project?.directory || localDirectory(), text: encodeProject(doc),
      occupied: [...files.values()].filter((other) => other !== tab && other.project).map((other) => other.project.key),
    };
    try {
      let result = await LocalFiles.save(options);
      if (result.status === 'conflict') {
        if (!confirm('磁盘上的文件已更改或移动。要将当前修改另存到其他位置吗？')) return false;
        result = await LocalFiles.save({ ...options, chooseLocation: true });
      }
      if (result.status === 'occupied') toast('这个文件已在另一个标签中打开。');
      if (result.status === 'conflict') toast('请选择其他文件名或位置。');
      if (result.status !== 'saved') return false;

      const { status, ...project } = result;
      const boardId = curBoard(tab.doc).id;
      doc.name = project.name;
      prepareDoc(doc);
      const selected = doc.boards.findIndex((board) => board.id === boardId);
      if (selected >= 0) doc._bi = selected;
      if (JSON.stringify(tab.doc) === original) tab.doc = doc;
      else {
        tab.doc.name = doc.name;
        if (!tab.doc.data) tab.doc.data = M.clone(doc.data);
      }
      tab.project = project;
      tab.savedSnap = JSON.stringify(doc);
      tab.lastSnap = JSON.stringify(tab.doc);
      if (activeTab() === tab && !S.moduleEdit) {
        S.doc = tab.doc;
        S.savedSnap = tab.savedSnap;
        lastSnap = tab.lastSnap;
        $('#file-name').value = project.name;
        if (JSON.stringify(tab.doc) === tab.savedSnap) renderAll();
      }
      persistDraft(tab, tab.lastSnap);
      persistWorkspace();
      rememberFile(tab.id);
      if (homeFolder()) void refreshLocalFolder();
      renderSaveState(); renderHome();
      toast('已保存：' + project.name);
      return true;
    } catch {
      toast('保存失败，修改已保留。请检查文件夹或选择其他位置。');
      return false;
    }
  }

  async function commitFileTab(tab) {
    const doc = tab.doc;
    // 第一次保存时把当前的箱规、全局字段和日期固定进文件
    if (!doc.data) { doc.data = snapshotData(tab.view.specId); refreshBoardSpecs(doc); }
    const stored = Store.data.templates[doc.id];
    if (stored && Object.hasOwn(stored, 'folderId')) doc.folderId = stored.folderId;
    const snapshot = JSON.stringify(doc);
    tab.lastSnap = snapshot;
    if (S.doc === doc) lastSnap = snapshot;
    await Store.put('templates', JSON.parse(snapshot));
    if (!Store.online) {
      persistDraft(tab, JSON.stringify(tab.doc)); persistWorkspace();
      toast(tab.durable ? '保存失败，草稿已保留，请重试。' : '保存失败，请保持应用打开并重试。');
      return false;
    }
    tab.savedSnap = snapshot;
    if (activeTab() === tab && !S.moduleEdit) S.savedSnap = snapshot;
    persistDraft(tab, JSON.stringify(tab.doc)); persistWorkspace();
    rememberFile(doc.id); renderSaveState(); renderHome();
    toast('已保存：' + doc.name);
    return true;
  }
  // 去掉末尾的“副本 / 副本 2”，再找一个没被占用的名字
  function copyName(name) {
    const base = String(name || UNTITLED).replace(/(\s*副本(\s*\d+)?)+$/, '').trim() || UNTITLED;
    const used = new Set(Object.values(Store.data.templates).map((t) => (t.name || '').trim()));
    let n = base + ' 副本', i = 2;
    while (used.has(n)) n = `${base} 副本 ${i++}`;
    return n;
  }
  async function saveAs() {
    if (moduleBlocked()) return;
    finishTableCellEdit({ redraw: true });
    if (S.editingId) endEdit();
    if (LocalFiles) { checkpoint(); return saveFileTab(captureActiveTab(), true); }
    const cur = ($('#file-name').value || '').trim() || S.doc.name;
    const isNew = !Store.data.templates[S.doc.id];
    let name = '';
    for (;;) {
      name = (prompt('另存为新文件（原文件不变）\n唛头名称：', name || (isNew ? cur : copyName(cur))) || '').trim();
      if (!name) return;
      const dup = Object.values(Store.data.templates).some((t) => (t.name || '').trim() === name);
      if (!dup || confirm(`已经有一个叫“${name}”的唛头了。仍然用这个名字另存一份吗？\n（选“取消”重新起名）`)) break;
    }
    const copy = { ...M.clone(S.doc), id: 't' + M.uid(), name };
    delete copy.updatedAt;
    startDocument(copy, true);
    await saveDoc();
  }
  function openDoc(t) {
    if (moduleBlocked()) return;
    if (files.has(t.id)) { activateTab(t.id); return; }
    startDocument(M.clone(Store.data.templates[t.id] || t), false);
  }
  function startDocument(doc, fresh, state) {
    const tab = makeFileTab(doc, '', state);
    if (!fresh) tab.savedSnap = tab.lastSnap;
    files.set(doc.id, tab);
    persistDraft(tab, tab.lastSnap);
    activateTab(doc.id);
    stage.focus({ preventScroll: true });
  }
  function prepareDoc(d) {
    normDoc(d, 0);
    d.lay = Object.assign(defaultLay(), d.lay);
    d.boards.forEach((b) => { b.mark = Object.assign({ border: { on: false, width: 0.6, radius: 0 }, safe: 3, guides: { x: [], y: [] } }, b.mark); });
    return d;
  }

  // ---------------- 右栏 ----------------
  let binds = [];
  function refreshBinds() {
    binds = binds.filter((b) => b.input.isConnected);
    binds.forEach((b) => { if (document.activeElement !== b.input) { const v = b.get(); if (v !== undefined) b.input.value = v; } });
  }
  // 在数值名称上按住左右拖动即可调节（像 Figma）
  function scrubber(el, get, apply, opt) {
    if (opt.disabled) return el;
    el.classList.add('scrub');
    el.title = TXT('按住左右拖动调节（Shift 快 · ⌥ 细）');
    const step = opt.step || 0.5, per = opt.scrub || step / 4;
    const stepDecimals = (String(step).split('.')[1] || '').length;
    const dec = opt.stepOnly ? stepDecimals : Math.max(stepDecimals, (String(per).split('.')[1] || '').length > 2 ? 2 : 0);
    el.addEventListener('pointerdown', (e) => {
      const input = el.parentNode.querySelector('input');
      if (e.button !== 0 || input.disabled) return;
      e.preventDefault();
      const v0 = parseFloat(get()) || 0, x0 = e.clientX;
      let moved = false;
      el.setPointerCapture(e.pointerId);
      document.body.classList.add('scrubbing');
      const mv = (ev) => {
        if (!moved) {
          if (Math.abs(ev.clientX - x0) < 2) return;
          opt.onStart?.();
          moved = true;
        }
        const mul = ev.shiftKey ? 10 : ev.altKey ? 0.1 : 1;
        const delta = (ev.clientX - x0) * per * mul;
        let v = v0 + (opt.stepOnly ? Math.round(delta / step) * step : delta);
        if (opt.min != null) v = Math.max(opt.min, v);
        if (opt.max != null) v = Math.min(opt.max, v);
        const value = +v.toFixed(dec);
        if (value !== get()) apply(value);
      };
      const up = () => {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        document.body.classList.remove('scrubbing');
        if (moved) {
          if (opt.onFinish) opt.onFinish();
          else { checkpoint(); renderRight(); }
        } else input.focus();
      };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    return el;
  }
  function numberWithGrip(input, get, apply, opt = {}) {
    const pre = scrubber(h('span', { class: 'pre', 'aria-hidden': 'true' }, opt.icon ? ic(opt.icon) : (opt.pre || ic('ndrag'))), get, apply, opt);
    return h('div', { class: 'num-field' + (opt.disabled ? ' is-disabled' : '') }, pre, input);
  }
  function numInput(label, get, set, opt) {
    opt = opt || {};
    const inp = h('input', {
      class: 'inp', type: 'number', step: opt.step || 0.5, min: opt.min, max: opt.max, value: get(),
      placeholder: opt.placeholder, disabled: opt.disabled, 'aria-label': opt.aria || label,
      onInput: (e) => {
        const value = e.target.valueAsNumber;
        if (!Number.isFinite(value)) return;
        set(value); renderCanvas();
        if (!opt.commitOnChange) checkpointSoon();
      },
      onChange: () => { if (opt.commitOnChange) checkpoint(); renderRight(); },
    });
    binds.push({ input: inp, get });
    const apply = (v) => { set(v); inp.value = v; renderCanvas(); };
    const box = opt.drag === false ? inp : numberWithGrip(inp, opt.dragBase || get, apply, opt);
    if (opt.pre && !opt.label) { box.title = label; return box; }
    return h('div', { class: 'field' }, h('span', { class: 'lbl' }, label), box);
  }
  function seg(opts, cur, set, aria) {
    const sw = (c) => h('span', { class: 'sw' + (c === 'none' ? ' sw-none' : c === 'orig' ? ' sw-orig' : ''), style: /^#/.test(c) ? 'background:' + c : null });
    const selected = opts.findIndex((option) => option[0] === cur);
    const group = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': aria || null });
    opts.forEach((o, index) => {
      const activate = (event) => {
        const button = event.currentTarget;
        const region = group.closest('#right-body, #left-body, #modal');
        const peers = () => [...region.querySelectorAll('.seg')].filter((node) => node.getAttribute('aria-label') === group.getAttribute('aria-label'));
        const position = region ? peers().indexOf(group) : -1;
        const focused = document.activeElement === button;
        set(o[0]);
        if (focused && !group.isConnected && position >= 0 && document.activeElement === document.body) {
          const replacement = peers()[position];
          (replacement?.querySelector('[aria-checked="true"]') || replacement?.children[index])?.focus({ preventScroll: true });
        }
      };
      group.appendChild(h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(index === selected), 'aria-label': o[2] || null,
        tabindex: index === Math.max(0, selected) ? 0 : -1, class: (index === selected ? 'on' : '') + (!o[1] && (o[3] || o[4]) ? ' ico' : ''),
        'data-tip': o[2] || null, onClick: activate,
      }, o[4] ? sw(o[4]) : o[3] ? ic(o[3]) : null, o[1]));
    });
    return group;
  }
  function slider(label, get, set, min, max, step, unit) {
    const v = h('span', { class: 'val' }, get() + (unit || ''));
    const r = h('input', { type: 'range', min, max, step, value: get(), 'aria-label': label, onInput: (e) => { set(+e.target.value); v.textContent = e.target.value + (unit || ''); renderCanvas(); checkpointSoon(); } });
    binds.push({ input: r, get });
    return h('div', { class: 'field' }, h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, label), v), r);
  }
  function check(label, get, set) {
    return h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!get(), onChange: (e) => { set(e.target.checked); commitRender(); } }), label);
  }
  function upd(fn) { return (v) => { selEls().forEach((e) => fn(e, v)); }; }

  function renderRight() { renderRight0(); tidyHelp($('#right-body')); markTableCell(); }
  function renderRight0() {
    updateFieldHint();
    renderToolbar(); // 选中的元素变了，对齐等按钮的可用状态也要跟着变
    const body = $('#right-body'); binds = [];
    if (S.mode === 'layout') { body.replaceChildren(); return renderLayoutPanel(body); }
    $('#print-actions').hidden = $('#layout-jump').hidden = true;
    const els = selEls();
    if (els.length !== 1 || els[0].type !== 'table' || S.tcell?.id !== els[0].id) S.tcell = null;
    if (S.tcell?.axis) S.tcell.index = Math.min(S.tcell.index, els[0][S.tcell.axis].length - 1);
    const previousTable = body.querySelector(':scope > .table-inspector')?.dataset.scope;
    const quick = S.moduleEdit ? null : body.querySelector(':scope > .quick-content');
    [...body.children].forEach((child) => { if (child !== quick) child.remove(); });
    if (!S.moduleEdit) renderQuickContent(body, quick, els);
    if (!els.length) return renderMarkPanel(body);
    if (els.length > 1) return renderMultiPanel(body, els);
    const el = els[0];
    const isText = el.type === 'text';
    const geo = h('div', { class: 'sec' },
      h('div', { class: 'grid2' },
        numInput('X', () => M.r1(el.x), (v) => (el.x = v), { pre: 'X', scrub: 0.1 }),
        numInput('Y', () => M.r1(el.y), (v) => (el.y = v), { pre: 'Y', scrub: 0.1 }),
        numInput('宽', () => M.r1(el.w), (v) => { el.w = Math.max(0.5, v); if (isText) el.autoW = false; }, { pre: 'W', min: 0.5, scrub: 0.1 }),
        numInput('高', () => M.r1(el.h), (v) => (el.h = Math.max(0.3, v)), { pre: 'H', min: 0.3, scrub: 0.1, disabled: isText }),
        numInput('旋转', () => el.rot || 0, (v) => (el.rot = ((v % 360) + 360) % 360), { pre: '°', step: 1, scrub: 0.5 }),
        h('div', { class: 'row', style: 'gap:4px' },
          h('button', { class: 'btn', type: 'button', style: 'flex:1', title: '逆时针 90°', onClick: () => rotateSel(-90) }, '−90°'),
          h('button', { class: 'btn', type: 'button', style: 'flex:1', title: '顺时针 90°', onClick: () => rotateSel(90) }, '+90°'))),
      null);
    if (el.type === 'table') {
      const panel = renderTablePanel(el, geo);
      body.appendChild(panel);
      if (previousTable && previousTable !== panel.dataset.scope) body.scrollTop = 0;
      return;
    }
    add(body, h('div', { class: 'sec-h' },
      h('span', { class: 'title' }, (el.sym ? 'DataMatrix' : KIND[el.type]) || '元素'),
      h('div', { class: 'row', style: 'gap:2px' },
        iconBtn('up', '上移一层（⌘]）', () => reorder(1), 'btn-sm btn-ghost'),
        iconBtn('down', '下移一层（⌘[）', () => reorder(-1), 'btn-sm btn-ghost'),
        iconBtn('plus', '存为模块', () => openSaveAsModule(selEls()), 'btn-sm btn-ghost'),
        iconBtn('copy', '复制一份（⌘D）', () => duplicateSel(3), 'btn-sm btn-ghost'),
        iconBtn(el.locked ? 'lock' : 'unlock', el.locked ? '解锁' : '锁定', () => { el.locked = !el.locked; commitRender(); }, 'btn-sm btn-ghost'),
        iconBtn('trash', '删除（Delete）', deleteSel, 'btn-sm btn-ghost btn-danger'))), isText ? null : [alignBar(1), geo]);

    if (isText) {
      const editingThis = S.editingId === el.id, range = editingThis && S.textSel;
      const sv = (k) => (range ? M.styleAt(el, range.s)[k] : el[k]);
      const ta = h('textarea', { class: 'inp', spellcheck: 'false', value: el.text, onInput: (e) => { M.setTextKeep(el, e.target.value); if (editingThis) refreshEditing(); else renderCanvas(); checkpointSoon(); renderLeftIfLayersSoon(); } });
      rightTa = ta;
      const lineChips = h('div', { class: 'chips' }, allFieldLines().map((fl) => h('button', { class: 'chip', type: 'button', title: `插入一行：${fl.text}`, onPointerdown: (e) => e.preventDefault(), onClick: () => {
        const res = insertLineAt(ta.value, document.activeElement === ta ? ta.selectionEnd : ta.value.length, fl.text);
        ta.value = res.v; M.setTextKeep(el, res.v); applyFlStyle(el, res.caret - fl.text.length, res.caret, flStyle(fl)); ta.focus(); ta.setSelectionRange(res.caret, res.caret); if (editingThis) refreshEditing(); else renderCanvas(); checkpointSoon(); renderLeftIfLayersSoon();
      } }, fl.label)));
      const tokens = h('div', { class: 'chips' }, M.tokensFor(curSpec()).map((t) => h('button', { class: 'chip', type: 'button', title: '插入到光标处', onPointerdown: (e) => e.preventDefault(), onClick: () => {
        const s = ta.selectionStart ?? ta.value.length, en = ta.selectionEnd ?? s;
        ta.value = ta.value.slice(0, s) + t + ta.value.slice(en); M.setTextKeep(el, ta.value); ta.focus(); ta.setSelectionRange(s + t.length, s + t.length); if (editingThis) refreshEditing(); else renderCanvas(); checkpointSoon();
      } }, t)));
      const m = M.textMetrics(el, M.resolve(el.text, renderCtx(0)));
      const fontSel = h('select', { class: 'inp', onChange: (e) => { setTextStyle(el, 'font', e.target.value); commitRender(); } }, fontOptions(sv('font')));
      const curColor = sv('color') || '#000';
      const richNote = range
        ? h('div', { class: 'note note-sel' }, h('div', null, `已选中 ${range.e - range.s} 个字：下面的字体、字号、字重、字宽、字距、颜色只改这几个字。行距、对齐等仍对整段生效。`),
            M.rangeHasOwnStyle(el, range.s, range.e) ? h('button', { class: 'btn btn-sm', type: 'button', style: 'margin-top:6px', onClick: () => { M.styleRange(el, range.s, range.e, { fs: null, weight: null, font: null, wdth: null, ls: null, color: null }); refreshEditing(); commitRender(); } }, '去掉这几个字的单独样式') : null)
        : el.segs
          ? h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'cap' }, '含局部样式'), h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { delete el.segs; if (editingThis) refreshEditing(); commitRender(); } }, '统一成整段样式'))
          : null;
      add(body, 
        h('div', { class: 'sec' }, h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '文字内容')), ta, fold('插入字段', 'insTok', false, h('span', { class: 'cap' }, '整行'), lineChips, h('span', { class: 'cap' }, '字段'), tokens)),
        alignBar(1), geo,
        h('div', { class: 'sec' + (range ? ' sec-range' : '') },
          richNote,
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, '字体'), fontSel),
          h('div', { class: 'grid2' },
            numInput('字号 pt', () => sv('fs'), (v) => setTextStyle(el, 'fs', Math.max(2, v)), { step: 0.5, min: 2, scrub: 0.25, icon: 'nfs' }),
            numInput('字重', () => sv('weight') || 400, (v) => setTextStyle(el, 'weight', v), { step: 10, min: 100, max: 1000, scrub: 4, pre: 'B', label: true })),
          numInput('字宽 %', () => sv('wdth') || 100, (v) => setTextStyle(el, 'wdth', Math.max(25, Math.min(151, v))), { min: 25, max: 151, step: 1, stepOnly: true, icon: 'textWidth' }),
          h('div', { class: 'field' }, h('span', { class: 'lbl' }, '字宽方式'),
            seg([['auto', '', '自动', 'wmAuto'], ['axis', '', '字体宽度轴', 'wmAxis'], ['scale', '', '整体压缩', 'wmScale']], el.wmode || 'auto', (v) => { el.wmode = v; commitRender(); }, '字宽方式')),
          h('div', { class: 'grid2' },
            numInput('行距', () => el.lh || 1.15, (v) => (el.lh = Math.max(0.5, v)), { step: 0.01, min: 0.5, scrub: 0.005, icon: 'nlh' }),
            numInput('字距 em', () => sv('ls') || 0, (v) => setTextStyle(el, 'ls', v), { step: 0.005, scrub: 0.001, icon: 'nls' })),
          h('div', { class: 'field' }, h('span', { class: 'lbl' }, '颜色'),
            h('div', { class: 'row' },
              seg([['#000', '', '黑', null, '#000'], ['#ffffff', '', '白', null, '#ffffff']], curColor === '#ffffff' ? '#ffffff' : curColor === '#000' || curColor === '#000000' ? '#000' : '', (v) => { setTextStyle(el, 'color', v); commitRender(); }, '文字颜色'),
              h('input', { type: 'color', class: 'color-pick', title: '其他颜色', value: /^#[0-9a-f]{6}$/i.test(curColor) ? curColor : '#000000', onInput: (e) => { setTextStyle(el, 'color', e.target.value); renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() }))),
          ),
        h('div', { class: 'sec' },
          h('span', { class: 'lbl' }, '对齐'),
          seg([['left', '', '靠左', 'tl'], ['center', '', '居中', 'tc'], ['right', '', '靠右', 'tr']], el.align || 'left', (v) => { el.align = v; if (el.autoW && el.text.includes('\n') === false) { /* 单行自动宽度时对齐无差别 */ } commitRender(); }, '文字对齐'),
          h('div', { class: 'grid2' },
            h('div', { class: 'field' }, h('span', { class: 'lbl' }, '排列方向'), seg([[false, '', '横排', 'etext'], [true, '', '竖排', 'evtext']], !!el.vertical, (v) => { el.vertical = v; el.autoW = true; commitRender(); })),
            h('div', { class: 'field' }, h('span', { class: 'lbl' }, '框宽'), seg([[true, '', '自动宽度', 'wauto'], [false, '', '固定宽度', 'wfix']], !!el.autoW, (v) => { el.autoW = v; commitRender(); }))),
          null),
        h('div', { class: 'sec' },
          h('span', { class: 'lbl' }, '内容会变的文字'),
          el.vertical ? null : check('太长时自动压窄，不超出框宽', () => el.fit && !el.autoW, (v) => { el.fit = v; if (v) el.autoW = false; }),
          check('字段没有内容时，整行不印', () => el.hideEmpty !== false, (v) => { el.hideEmpty = v; }),
          null),
      );
    } else if (el.type === 'barcode') {
      const fmt = el.fmt || 'ean13', bt = M.BARCODE_TYPES.find((t) => t.id === fmt);
      const r = M.barcode(fmt, M.resolve(el.code, renderCtx(0)));
      const tokenHint = (r.ok || !/\{[^}]+\}/.test(el.code)) ? '' : ` 请在当前箱规里填写“${(el.code.match(/\{([^}]+)\}/) || [])[1]}”。`;
      const SIZE_TIP = { ean13: '标准宽度 37.3 mm，可在 80%–200% 之间缩放，不要小于 30 mm。', ean8: '标准宽度 26.7 mm，不要小于 21 mm。', upca: '标准宽度 37.3 mm，不要小于 30 mm。', itf14: '标准尺寸约 152 × 41 mm（含保护框），可缩到 62.5%，外箱上一般印 100% 或以上。', code128: '内容越长条码越宽；单个条最细处建议不小于 0.25 mm。', code39: '内容越长条码越宽；单个窄条建议不小于 0.25 mm。', gs1128: '常用写法：(02)0{条码}(37){数量} = 箱内商品条码 + 每箱数量；(00) 后面写 17 位会自动补校验位成 SSCC-18。(02)(00) 少写一位都会自动补校验位。' };
      add(body, h('div', { class: 'sec' },
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '条码类型'),
          h('select', { class: 'inp', onChange: (e) => {
            el.fmt = e.target.value;
            if (el.fmt === 'itf14' && el.code === '{条码}') el.code = '{箱码}';
            else if (el.fmt !== 'itf14' && el.code === '{箱码}') el.code = '{条码}';
            if (el.fmt === 'itf14' && el.w < 60) { el.w = 72; el.h = Math.max(el.h, 18); }
            if (el.fmt === 'gs1128' && !/^\(/.test(el.code)) { el.code = '(02)0{条码}(37){数量}'; if (el.w < 70) el.w = 80; }
            commitRender();
          } }, M.BARCODE_TYPES.map((t) => h('option', { value: t.id, selected: t.id === fmt }, `${t.t} · ${t.note}`)))),
        h('label', { class: 'field' }, h('span', { class: 'sec-h' }, h('span', { class: 'lbl' }, '条码内容'), h('span', { class: 'tok' }, fmt === 'itf14' ? '可写 {箱码}' : fmt === 'gs1128' ? '(AI)数据，可写字段' : '可写 {条码} {货号} 等')),
          h('input', { class: 'inp', value: el.code, placeholder: bt ? bt.note : '', onInput: (e) => { el.code = e.target.value; renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() })),
        h('div', { class: 'note ' + (r.ok ? 'note-ok' : 'note-bad') }, r.ok ? r.msg : r.msg + tokenHint),
        check(fmt === 'code128' || fmt === 'code39' || fmt === 'gs1128' ? '条码下方显示内容' : '条码下方显示数字', () => el.showText !== false, (v) => (el.showText = v)),
        fmt === 'itf14' ? check('保护框', () => el.bearer !== false, (v) => (el.bearer = v)) : null,
        null),
        el.showText !== false ? (() => {
          const d = h('details', { class: 'more', onToggle: (e) => (S.barMore = e.target.open) },
            h('summary', null, '下方数字样式'),
            h('div', { class: 'more-body' },
              h('label', { class: 'field' }, h('span', { class: 'lbl' }, '字体'), h('select', { class: 'inp', onChange: (e) => { el.dFont = e.target.value || undefined; commitRender(); } },
                h('option', { value: '' }, '默认（Roboto Flex）'), Object.keys(M.FONTS).filter((k) => k !== 'roboto').map((k) => h('option', { value: k, selected: el.dFont === k }, M.FONTS[k].label)))),
              h('div', { class: 'grid2' },
                numInput('字重', () => el.dWeight || 400, (v) => (el.dWeight = v), { step: 10, min: 100, max: 1000, scrub: 4, pre: 'B', label: true }),
                numInput('大小 %', () => el.dScale || 100, (v) => (el.dScale = Math.max(30, v)), { step: 1, min: 30, max: 200, scrub: 0.5, icon: 'nfs' })),
              numInput('离条码的距离 mm', () => el.dGap || 0, (v) => (el.dGap = v), { step: 0.1, scrub: 0.02, icon: 'ngy' }),
              (el.dFont || el.dWeight || el.dScale || el.dGap) ? h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { delete el.dFont; delete el.dWeight; delete el.dScale; delete el.dGap; commitRender(); } }, '恢复默认') : null));
          if (S.barMore) d.open = true;
          return d;
        })() : null);
    } else if (el.type === 'svg') {
      renderSvgPanel(body, el);
    } else if (el.type === 'qr') {
      renderQrPanel(body, el);
    } else if (el.type === 'image') {
      renderImagePanel(body, el);
    } else if (el.type === 'symbol') {
      add(body, h('div', { class: 'sec' },
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '标志'), h('select', { class: 'inp', onChange: (e) => { el.kind = e.target.value; commitRender(); } }, Object.keys(M.SYMBOLS).map((k) => h('option', { value: k, selected: el.kind === k }, M.SYMBOLS[k].t)))),
        check('外框', () => el.frame, (v) => (el.frame = v)),
        colorField('颜色', () => el.color || '#000', (v) => (el.color = v)),
        colorField('底色', () => el.bg || '', (v) => (el.bg = v || undefined), { none: '无' })));
    } else {
      add(body, h('div', { class: 'sec' },
        h('div', { class: 'grid2' },
          numInput('线宽 mm', () => el.sw || 0.5, (v) => (el.sw = Math.max(0.05, v)), { step: 0.1, min: 0.05, scrub: 0.02, icon: 'nsw' }),
          el.type === 'rect' ? numInput('圆角 mm', () => el.r || 0, (v) => (el.r = Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon: 'nrad' }) : h('span')),
        el.type !== 'line' && el.type !== 'arrow' ? check('实心填充', () => el.fill, (v) => { el.fill = v; if (!v) delete el.noStroke; }) : null,
        el.fill && el.type !== 'line' && el.type !== 'arrow' ? check('不要边线', () => !!el.noStroke, (v) => (el.noStroke = v || undefined)) : null,
        colorField('颜色', () => el.color || '#000', (v) => (el.color = v)),
        null));
    }
    add(body, condSection(el));
  }
  // ---------- 表格 ----------
  // el.cells 补齐成 行数 × 列数 的二维数组
  function tableNorm(el) {
    const R = el.rows.length, C = el.cols.length;
    el.cells = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => ((el.cells || [])[r] || [])[c] || {}));
    return el;
  }
  // 合并格使用左上角。整表状态仍可用首格作为键盘编辑的起点。
  function tcellOf(el) {
    const G = M.tableGrid(el);
    const pick = S.tcell?.id === el.id ? S.tcell : null;
    const selected = pick && G.cov[pick.r]?.[pick.c];
    const track = pick?.axis && pick.index < (pick.axis === 'rows' ? G.R : G.C) ? pick : null;
    const firstInTrack = track && (track.axis === 'rows' ? G.cov[track.index][0] : G.cov[0][track.index]);
    const [r, c] = selected || firstInTrack || [0, 0];
    return { t: { id: el.id, r, c }, g: G.cells.find((x) => x.r === r && x.c === c), G, selected: !!selected, track };
  }
  function cellsInTrack(grid, track) {
    return grid.cells.filter((cell) => {
      const rows = track.axis === 'rows', start = rows ? cell.r : cell.c;
      return track.index >= start && track.index < start + (rows ? cell.rs : cell.cs);
    });
  }
  const TB_STYLE_KEYS = ['align', 'valign', 'fs', 'weight', 'color', 'fill', 'font', 'wrap', 'ls'];
  function tableOp(el, op, index) {
    clearTimeout(cpT); checkpoint();
    tableNorm(el);
    const { g, G, selected, track } = tcellOf(el), R = G.R, C = G.C;
    const updateTrack = (axis, at, delta) => {
      if (track?.axis !== axis) return;
      const index = track.index >= at ? track.index + delta : track.index;
      track.index = Math.min(el[axis].length - 1, track.index === at && delta < 0 ? at : index);
    };
    const style = (src) => { const o = {}; TB_STYLE_KEYS.forEach((k) => { if (src[k] != null) o[k] = src[k]; }); return o; };
    if (op === 'rowBelow' || op === 'rowAbove') {
      const at = index ?? (op === 'rowBelow' ? g.r + g.rs : g.r);
      const ref = Math.min(R - 1, op === 'rowBelow' ? at - 1 : at);
      G.cells.forEach((a) => { if (a.r < at && a.r + a.rs > at) el.cells[a.r][a.c].rs = a.rs + 1; });
      el.h = M.r2(el.h + (G.ys[ref + 1] - G.ys[ref]));
      el.rows.splice(at, 0, el.rows[ref]);
      el.cells.splice(at, 0, el.cells[ref].map((x) => style(x)));
      S.tcell = { id: el.id, r: at, c: g.c };
      updateTrack('rows', at, 1);
    } else if (op === 'colRight' || op === 'colLeft') {
      const at = index ?? (op === 'colRight' ? g.c + g.cs : g.c);
      const ref = Math.min(C - 1, op === 'colRight' ? at - 1 : at);
      G.cells.forEach((a) => { if (a.c < at && a.c + a.cs > at) el.cells[a.r][a.c].cs = a.cs + 1; });
      el.w = M.r2(el.w + (G.xs[ref + 1] - G.xs[ref]));
      el.cols.splice(at, 0, el.cols[ref]);
      el.cells.forEach((row) => row.splice(at, 0, style(row[ref] || {})));
      S.tcell = { id: el.id, r: g.r, c: at };
      updateTrack('cols', at, 1);
    } else if (op === 'delRow') {
      if (R <= 1) { toast('至少要留一行。'); return; }
      const r = index ?? g.r;
      G.cells.forEach((a) => {
        if (a.r < r && a.r + a.rs > r) el.cells[a.r][a.c].rs = a.rs - 1;
        else if (a.r === r && a.rs > 1) el.cells[r + 1][a.c] = Object.assign({}, el.cells[r][a.c], { rs: a.rs - 1 });
      });
      el.h = Math.max(2, el.h - (G.ys[r + 1] - G.ys[r]));
      el.rows.splice(r, 1); el.cells.splice(r, 1);
      S.tcell = { id: el.id, r: Math.min(r, el.rows.length - 1), c: g.c };
      updateTrack('rows', r, -1);
    } else if (op === 'delCol') {
      if (C <= 1) { toast('至少要留一列。'); return; }
      const c = index ?? g.c;
      G.cells.forEach((a) => {
        if (a.c < c && a.c + a.cs > c) el.cells[a.r][a.c].cs = a.cs - 1;
        else if (a.c === c && a.cs > 1) el.cells[a.r][c + 1] = Object.assign({}, el.cells[a.r][c], { cs: a.cs - 1 });
      });
      el.w = Math.max(2, el.w - (G.xs[c + 1] - G.xs[c]));
      el.cols.splice(c, 1); el.cells.forEach((row) => row.splice(c, 1));
      S.tcell = { id: el.id, r: g.r, c: Math.min(c, el.cols.length - 1) };
      updateTrack('cols', c, -1);
    } else if (op === 'mergeRight' || op === 'mergeDown') {
      const right = op === 'mergeRight';
      const nb = G.cells.find((a) => (right ? a.r === g.r && a.c === g.c + g.cs : a.c === g.c && a.r === g.r + g.rs));
      if (!nb || (right ? nb.rs !== g.rs : nb.cs !== g.cs)) { toast(right ? '右边没有同样高的格子可以合并。' : '下面没有同样宽的格子可以合并。'); return; }
      const me = el.cells[g.r][g.c], other = el.cells[nb.r][nb.c];
      if (!String(me.t || '').trim() && other.t) me.t = other.t; else if (other.t && String(other.t).trim()) me.t = `${me.t || ''} ${other.t}`.trim();
      if (right) me.cs = g.cs + nb.cs; else me.rs = g.rs + nb.rs;
      el.cells[nb.r][nb.c] = style(other);
    } else if (op === 'split') {
      const me = el.cells[g.r][g.c]; delete me.cs; delete me.rs;
    } else if (op === 'evenCols') { const n = el.cols.length; el.cols = el.cols.map(() => M.r2(el.w / n)); }
    else if (op === 'evenRows') { const n = el.rows.length; el.rows = el.rows.map(() => M.r2(el.h / n)); }
    if (!selected) S.tcell = track;
    commitRender();
  }
  // 合并格只设置一次样式，选中它所跨过的任意行列时高亮整格。
  function markTableCell() {
    document.querySelectorAll('.mk-tcell:is(.tc-on, .tc-track)').forEach((x) => x.classList.remove('tc-on', 'tc-track'));
    const els = selEls(); if (els.length !== 1 || els[0].type !== 'table' || !S.tcell || S.tcell.id !== els[0].id) return;
    const n = nodes[els[0].id]; if (!n) return;
    const { t, G, selected, track } = tcellOf(els[0]);
    if (selected) n.querySelector(`.mk-tcell[data-rc="${t.r},${t.c}"]`)?.classList.add('tc-on');
    if (track) cellsInTrack(G, track).forEach(({ r, c }) => n.querySelector(`.mk-tcell[data-rc="${r},${c}"]`)?.classList.add('tc-track'));
  }
  function tableCellAtPointer(el, e) {
    const p = toMM(e), rad = (-(el.rot || 0) * Math.PI) / 180, cx = el.x + el.w / 2, cy = el.y + el.h / 2;
    const dx = p.x - cx, dy = p.y - cy, lx = dx * Math.cos(rad) - dy * Math.sin(rad) + el.w / 2, ly = dx * Math.sin(rad) + dy * Math.cos(rad) + el.h / 2;
    return M.tableCellAt(el, lx, ly);
  }
  function pickTableCell(el, e) {
    const g = tableCellAtPointer(el, e);
    if (g) editTableCell(el, g);
  }

  function editTableCell(el, g) {
    const host = nodes[el.id];
    if (!host || !g) return;
    finishTableCellEdit();
    tableNorm(el);
    S.tcell = { id: el.id, r: g.r, c: g.c };
    S.sel = [el.id];
    const cell = el.cells[g.r][g.c], Z = S.zoom;
    const input = h('textarea', {
      class: 'table-inline-input', spellcheck: 'false', wrap: cell.wrap ? 'soft' : 'off', 'aria-label': `编辑第 ${g.r + 1} 行第 ${g.c + 1} 列`,
      value: cell.t || '', style: `left:${g.x * Z}px;top:${g.y * Z}px;width:${g.w * Z}px;height:${g.h * Z}px;`,
    });
    Object.assign(input.style, {
      backgroundColor: cell.fill || '#fff', color: cell.color || el.color || '#000',
      fontFamily: (M.FONTS[cell.font || el.font] || M.FONTS.archivo).fam,
      fontSize: `${(cell.fs || el.fs || 10) * M.PT * Z}px`, fontWeight: cell.weight || el.weight || 400,
      letterSpacing: `${cell.ls || 0}em`, textAlign: cell.align || el.align || 'left',
      paddingInline: `${(el.pad ?? 1.5) * Z}px`,
    });
    S.tableEdit = { input, cell };
    host.appendChild(input);
    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation(); finishTableCellEdit({ redraw: true, focus: true }); return;
      }
      if (e.key !== 'Tab') return;
      e.preventDefault(); e.stopPropagation();
      const cells = M.tableGrid(el).cells;
      const index = cells.findIndex(({ r, c }) => r === g.r && c === g.c);
      const next = cells[index + (e.shiftKey ? -1 : 1)];
      finishTableCellEdit({ redraw: true, focus: !next });
      if (next) editTableCell(el, next);
    });
    input.addEventListener('blur', () => {
      if (S.tableEdit?.input !== input) return;
      finishTableCellEdit();
      requestAnimationFrame(() => {
        if (S.tableEdit || !S.doc.els.includes(el)) return;
        renderCanvas();
        const body = $('#right-body');
        if (!S.moduleEdit && S.mode === 'design') renderQuickContent(body, body.querySelector(':scope > .quick-content'), selEls());
      });
    });
    renderOverlay(); renderRight();
    input.focus({ preventScroll: true }); input.select();
  }

  function finishTableCellEdit({ redraw = false, focus = false } = {}) {
    const edit = S.tableEdit;
    if (!edit) return;
    S.tableEdit = null;
    const value = edit.input.value;
    edit.input.remove();
    if (value !== (edit.cell.t || '')) { edit.cell.t = value; checkpoint(); }
    if (redraw) { renderCanvas(); renderRight(); renderLeftIfLayers(); }
    if (focus) stage.focus({ preventScroll: true });
  }

  function tableTrackSizes(el, axis) {
    const grid = M.tableGrid(el), stops = axis === 'cols' ? grid.xs : grid.ys;
    return stops.slice(1).map((end, i) => end - stops[i]);
  }

  function setTableTrack(el, axis, index, value, sizes = tableTrackSizes(el, axis), original = el) {
    const key = axis === 'cols' ? 'w' : 'h', weights = sizes.slice();
    const previous = original[key];
    weights[index] = Math.max(Math.min(1, sizes[index]), M.r2(value));
    const next = M.r2(weights.reduce((sum, size) => sum + size, 0));
    const a = (el.rot || 0) * Math.PI / 180, dw = axis === 'cols' ? next - previous : 0, dh = axis === 'rows' ? next - previous : 0;
    // 改尺寸时让旋转后的左上角留在原处。
    el.x = M.r2(original.x + ((Math.cos(a) - 1) * dw - Math.sin(a) * dh) / 2);
    el.y = M.r2(original.y + (Math.sin(a) * dw + (Math.cos(a) - 1) * dh) / 2);
    el[key] = next; el[axis] = weights;
  }

  function startTableTrack(e, el, axis, index) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    clearTimeout(cpT); checkpoint(); stage.focus({ preventScroll: true });
    const original = { x: el.x, y: el.y, w: el.w, h: el.h, [axis]: el[axis] };
    S.drag = { type: 'table-size', id: el.id, axis, index, original, sizes: tableTrackSizes(el, axis), start: toMM(e) };
    capture(e);
  }

  function moveTableTrack(d, p) {
    const el = getEl(d.id);
    if (!el) return;
    const dx = p.x - d.start.x, dy = p.y - d.start.y, a = (el.rot || 0) * Math.PI / 180;
    if (!d.moved && Math.hypot(dx, dy) * S.zoom < 2) return;
    d.moved = true;
    const delta = d.axis === 'cols' ? dx * Math.cos(a) + dy * Math.sin(a) : dy * Math.cos(a) - dx * Math.sin(a);
    setTableTrack(el, d.axis, d.index, d.sizes[d.index] + delta, d.sizes, d.original);
    renderCanvas();
  }

  function renderTableSizeGuide(box, el, drag) {
    const cols = drag.axis === 'cols', sizes = tableTrackSizes(el, drag.axis);
    const pos = sizes.slice(0, drag.index + 1).reduce((sum, size) => sum + size, 0) * S.zoom;
    box.appendChild(h('div', { class: `table-track-guide ${cols ? 'col' : 'row'}`, style: `${cols ? 'left' : 'top'}:${pos}px` },
      h('span', { class: 'table-track-size' }, `${M.r2(sizes[drag.index])} mm`)));
  }

  function tableColumnName(index) {
    let name = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name;
    return name;
  }

  function selectTableTrack(el, axis, index) {
    S.tcell = { id: el.id, axis, index };
    S.lastDown = null;
    renderRight(); renderOverlay();
    return overlay.querySelector(`[data-table-track="${axis}:${index}"]`);
  }

  function openTableTrackMenu(el, axis, index, count, e) {
    e.preventDefault(); e.stopPropagation();
    const anchor = selectTableTrack(el, axis, index);
    if (!anchor) return;
    const cols = axis === 'cols';
    const size = `${M.r2(tableTrackSizes(el, axis)[index])} mm`;
    popMenu(anchor, [
      [cols ? '在左侧插入一列' : '在上方插入一行', () => tableOp(el, cols ? 'colLeft' : 'rowAbove', index), '', false, { content: ic(cols ? 'tcolLeft' : 'trowAbove') }],
      [cols ? '在右侧插入一列' : '在下方插入一行', () => tableOp(el, cols ? 'colRight' : 'rowBelow', index + 1), '', false, { content: ic(cols ? 'tcolRight' : 'trowBelow') }],
      '-',
      [cols ? '列宽…' : '行高…', () => {
        const input = $('#right-body .table-track-dimension input');
        input?.focus(); input?.select();
      }, '', false, { content: ic(cols ? 'ncols' : 'nrows'), detail: size }],
      '-',
      [cols ? '删除此列' : '删除此行', () => tableOp(el, cols ? 'delCol' : 'delRow', index), 'danger', count <= 1, { content: ic(cols ? 'tdelCol' : 'tdelRow') }],
    ], { className: 'table-axis-menu', placement: cols ? 'above' : 'left' });
  }

  function renderTableControls(box, el) {
    const { G: grid, g, selected, track } = tcellOf(el), Z = S.zoom;
    const button = (className, label, action, style, text) => h('button', {
      type: 'button', class: 'table-handle ' + className, 'aria-label': label, title: label, style,
      onPointerdown: (e) => e.stopPropagation(), onClick: action,
    }, text);
    for (const axis of ['cols', 'rows']) {
      const cols = axis === 'cols', stops = cols ? grid.xs : grid.ys, words = cols ? '列' : '行';
      const position = cols ? 'left' : 'top', end = stops.length - 1;
      const direction = cols ? 'col' : 'row';
      const rail = h('div', { class: `table-rail ${direction}` });
      box.appendChild(rail);
      box.appendChild(button(`table-add ${direction}`, cols ? '在右侧添加一列' : '在底部添加一行',
        () => tableOp(el, cols ? 'colRight' : 'rowBelow', end), '', ic('plus')));
      stops.slice(0, -1).forEach((start, i) => {
        const length = (stops[i + 1] - start) * Z;
        const first = cols ? g.c : g.r, span = cols ? g.cs : g.rs;
        const active = track?.axis === axis && track.index === i;
        const current = active || (selected && i >= first && i < first + span);
        const name = cols ? `${tableColumnName(i)} 列` : `第 ${i + 1} 行`;
        const header = button(`table-axis${current ? ' current' : ''}`, `选择${name}`,
          () => selectTableTrack(el, axis, i)?.focus({ preventScroll: true }),
          `${position}:${start * Z}px;${cols ? 'width' : 'height'}:${length}px`, cols ? tableColumnName(i) : String(i + 1));
        header.dataset.tableTrack = `${axis}:${i}`;
        header.title = `选择${name} · 右键打开菜单`;
        header.setAttribute('aria-pressed', String(active));
        header.addEventListener('contextmenu', (e) => openTableTrackMenu(el, axis, i, end, e));
        rail.appendChild(header);
        box.appendChild(h('div', { class: `table-handle table-track ${cols ? 'col' : 'row'}${i === end - 1 ? ' edge' : ''}`, role: 'separator',
          'aria-orientation': cols ? 'vertical' : 'horizontal', 'aria-label': `拖动调整第 ${i + 1} ${words}${cols ? '宽度' : '高度'}`,
          title: `拖动调整第 ${i + 1} ${words}${cols ? '宽度' : '高度'}`, style: `${position}:${stops[i + 1] * Z}px`,
          onPointerdown: (e) => startTableTrack(e, el, axis, i),
        }));
      });
    }
  }
  function normalizeTableColor(value) {
    return String(value || '').toLowerCase().replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/, '#$1$1$2$2$3$3');
  }

  function tableSwatch(color) {
    const swatch = h('span', {
      class: 'sw' + (color === '' ? ' sw-none' : ''), 'aria-hidden': 'true',
    }, color === null ? '—' : null);
    if (color) swatch.style.backgroundColor = color;
    return swatch;
  }

  function tableColor(label, value, set, none) {
    const colors = [['#000000', '黑色'], ['#ffffff', '白色'], [RED, '红色']];
    if (none) colors.unshift(['', none]);
    const current = value === null ? null : normalizeTableColor(value);
    const name = current === null ? '混合颜色' : colors.find(([hex]) => hex === current)?.[1] || current || '自定义颜色';
    const picker = h('input', {
      type: 'color', class: 'table-color-picker', tabindex: '-1', 'aria-label': '自定义' + label,
      value: current && /^#[0-9a-f]{6}$/.test(current) ? current : '#000000',
      onInput: (e) => {
        const hex = e.target.value;
        set(hex); renderCanvas();
        trigger.firstElementChild.replaceWith(tableSwatch(hex));
        trigger.title = hex; trigger.setAttribute('aria-label', label + ' · ' + hex);
      },
      onChange: () => { checkpoint(); renderRight(); },
    });
    const trigger = h('button', {
      type: 'button', class: 'inp table-color', title: name, 'aria-label': label + ' · ' + name, 'aria-haspopup': 'menu',
      onClick: (e) => popMenu(e.currentTarget, [
        ...colors.map(([hex, title]) => [title, () => { set(hex); commitRender(); }, '', false,
          { content: tableSwatch(hex), iconOnly: true, current: hex === current }]),
        ['自定义颜色…', () => { if (picker.showPicker) picker.showPicker(); else picker.click(); }, '', false,
          { content: ic('palette'), iconOnly: true }],
      ], { className: 'table-palette', horizontal: true }),
    }, tableSwatch(current), ic('down'));
    return h('div', { class: 'field table-color-field' }, h('span', { class: 'lbl' }, label), trigger, picker);
  }

  function tableNumber(label, unit, get, set, options) {
    const field = numInput(label, get, set, { ...options, aria: label + ' ' + unit });
    field.classList.add('table-number');
    field.appendChild(h('span', { class: 'table-unit', 'aria-hidden': 'true' }, unit));
    return field;
  }

  function renderTablePanel(el, geometry) {
    tableNorm(el);
    const { t, g, G, selected, track } = tcellOf(el);
    const cell = el.cells[t.r][t.c], scope = track?.axis || (selected ? 'cell' : 'whole');
    const trackName = track && (track.axis === 'rows' ? `第 ${track.index + 1} 行` : `${tableColumnName(track.index)} 列`);
    const changeScope = (next) => {
      if (scope === next) return;
      finishTableCellEdit();
      S.tcell = next === 'cell' ? t : null;
      renderCanvas(); renderRight();
      $('#right-body .table-scope .on')?.focus({ preventScroll: true });
    };
    const more = iconBtn('more', '表格操作', (e) => {
      const canMerge = (right) => G.cells.some((a) => right
        ? a.r === g.r && a.c === g.c + g.cs && a.rs === g.rs
        : a.r === g.r + g.rs && a.c === g.c && a.cs === g.cs);
      popMenu(e.currentTarget, [
        ...(selected ? [
          ['和右边合并', () => tableOp(el, 'mergeRight'), '', !canMerge(true)],
          ['和下面合并', () => tableOp(el, 'mergeDown'), '', !canMerge(false)],
          ['取消合并', () => tableOp(el, 'split'), '', g.cs === 1 && g.rs === 1],
          ['样式用到整列', () => {
            const style = Object.fromEntries(TB_STYLE_KEYS.filter((k) => cell[k] != null).map((k) => [k, cell[k]]));
            el.cells.forEach((row) => { const dest = row[t.c]; TB_STYLE_KEYS.forEach((k) => delete dest[k]); Object.assign(dest, style); });
            commitRender(); toast('已把这一格的样式用到整列');
          }], '-',
        ] : []),
        ['整表默认字体…', () => openModal((m) => {
          const font = h('select', { class: 'inp', 'aria-label': '整表默认字体' }, fontOptions(el.font || 'archivo'));
          add(m, h('div', { class: 'modal-h' }, h('span', { class: 'title' }, '整表默认字体')), font,
            h('div', { class: 'modal-f' },
              h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'),
              h('button', { class: 'btn btn-primary', type: 'button', onClick: () => { el.font = font.value; closeModal(); commitRender(); } }, '应用')));
        })],
        ['上移一层', () => reorder(1)],
        ['下移一层', () => reorder(-1)],
        ['存为模块', () => openSaveAsModule(selEls())],
        ['复制一份', () => duplicateSel(3)],
        [el.locked ? '解锁' : '锁定', () => { el.locked = !el.locked; commitRender(); }],
        '-',
        ['删除表格', deleteSel, 'danger'],
      ]);
    }, 'btn-sm btn-ghost table-more');
    more.setAttribute('aria-haspopup', 'menu');
    const toggle = seg([['whole', '整表'], [track?.axis || 'cell', trackName || '单元格']], scope, changeScope, '表格编辑范围');
    toggle.classList.add('table-scope');
    const header = h('header', { class: 'table-inspector-head' },
      h('div', { class: 'sec-h' }, h('span', { class: 'title' }, '表格'),
        h('div', { class: 'table-inspector-meta' },
          h('span', { class: 'cap' }, selected ? '第 ' + (t.r + 1) + ' 行 · ' + tableColumnName(t.c) + ' 列' : G.R + ' 行 × ' + G.C + ' 列'), more)),
      toggle);
    return h('div', { class: 'table-inspector', 'data-scope': scope },
      header, scope === 'whole' ? renderWholeTablePanel(el, geometry)
        : renderTableStylePanel(el, g, track ? cellsInTrack(G, track).map((item) => item.cell) : [cell], track));
  }

  function renderWholeTablePanel(el, geometry) {
    const side = S.tableBorderSide || 'outer';
    const getBorder = () => M.tableBorder(el, side);
    const setBorder = (patch) => {
      el.tableBorders ||= {};
      el.tableBorders[side] = Object.assign({}, el.tableBorders[side], patch);
    };
    const border = getBorder();
    const trackInputs = (axis, sizes) => sizes.map((_, i) => numInput(
      '第 ' + (i + 1) + (axis === 'cols' ? ' 列' : ' 行'), () => M.r2(tableTrackSizes(el, axis)[i]),
      (size) => setTableTrack(el, axis, i, size), { step: 0.1, min: 0.1, scrub: 0.1, pre: axis === 'cols' ? tableColumnName(i) : String(i + 1), label: true }));
    return [
      h('div', { class: 'table-inspector-group' },
        h('span', { class: 'title' }, '框线'),
        seg([['outer', '外框'], ['inner', '内线']], side, (v) => { S.tableBorderSide = v; renderRight(); $('#right-body .table-inspector-group .seg .on')?.focus({ preventScroll: true }); }, '框线范围'),
        h('div', { class: 'table-border-fields' },
          tableColor('颜色', border.enabled ? border.color : '', (v) => setBorder(v ? { color: v, enabled: true } : { enabled: false }), '无线条'),
          tableNumber('线宽', 'mm', () => getBorder().width, (v) => setBorder({ width: Math.max(0, v) }), { step: 0.1, min: 0, scrub: 0.02, icon: 'nsw' }),
          tableNumber('不透明度', '%', () => Math.round(getBorder().opacity * 100), (v) => setBorder({ opacity: Math.min(100, Math.max(0, v)) / 100 }), { step: 1, min: 0, max: 100, drag: false }))),
      fold('行列尺寸', 'tableSizes', false,
        h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '列宽 mm'), iconBtn('tevenC', '列宽平均', () => tableOp(el, 'evenCols'), 'btn-sm btn-ghost')),
        h('div', { class: 'tb-sizes' }, trackInputs('cols', tableTrackSizes(el, 'cols'))),
        h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '行高 mm'), iconBtn('tevenR', '行高平均', () => tableOp(el, 'evenRows'), 'btn-sm btn-ghost')),
        h('div', { class: 'tb-sizes' }, trackInputs('rows', tableTrackSizes(el, 'rows'))),
        numInput('左右留白 mm', () => el.pad ?? 1.5, (v) => (el.pad = Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.05 })),
      fold('位置与大小', 'tableGeometry', false, alignBar(1), geometry, condSection(el)),
    ];
  }

  function renderTableStylePanel(el, g, cells, track) {
    const cell = cells[0];
    const common = (get) => {
      const first = get(cell);
      return cells.every((item) => get(item) === first) ? first : null;
    };
    const set = (key) => (value) => {
      cells.forEach((item) => { if (value === '' || value == null) delete item[key]; else item[key] = value; });
    };
    const style = (key) => (value) => { set(key)(value); commitRender(); };
    const alignment = (options, current, handler, label) => {
      const control = seg(options, current, handler, label);
      if (current === null) {
        control.setAttribute('aria-description', '混合对齐');
        control.prepend(h('span', { class: 'table-mixed-align', title: '混合对齐', 'aria-hidden': 'true' }, '—'));
      }
      return control;
    };
    const font = common((item) => item.font || '');
    const size = (item) => item.fs || el.fs || 10;
    const weight = (item) => item.weight || el.weight || 400;
    const wrap = common((item) => !!item.wrap);
    const wrapInput = h('input', { type: 'checkbox', checked: wrap, onChange: (e) => style('wrap')(e.target.checked || undefined) });
    wrapInput.indeterminate = wrap === null;
    const insertField = track ? null : h('button', { class: 'btn table-insert-field', type: 'button', 'aria-haspopup': 'menu',
      onPointerdown: (e) => { if (S.tableEdit?.cell === cell) e.preventDefault(); },
      onClick: (e) => {
        const input = S.tableEdit?.cell === cell ? S.tableEdit.input : null;
        const value = input?.value ?? cell.t ?? '';
        const from = input?.selectionStart ?? value.length, to = input?.selectionEnd ?? from;
        popMenu(e.currentTarget, M.tokensFor(curSpec()).map((token) => [token, () => {
          finishTableCellEdit({ redraw: true });
          editTableCell(el, g);
          const editor = S.tableEdit?.input;
          if (!editor) return;
          editor.value = value.slice(0, from) + token + value.slice(to);
          editor.setSelectionRange(from + token.length, from + token.length);
        }]));
      },
    }, ic('plus'), '插入字段');
    const dimension = track && h('div', { class: 'table-track-dimension' },
      tableNumber(track.axis === 'rows' ? '行高' : '列宽', 'mm',
        () => M.r2(tableTrackSizes(el, track.axis)[track.index]), (v) => setTableTrack(el, track.axis, track.index, v),
        { step: 0.1, min: 0.1, scrub: 0.1, icon: track.axis === 'rows' ? 'nrows' : 'ncols', commitOnChange: true }));
    return [
      dimension,
      h('div', { class: 'table-inspector-group' },
        h('span', { class: 'title' }, '文字'),
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '字体'),
          h('select', { class: 'inp', onChange: (e) => style('font')(e.target.value) },
            font === null ? h('option', { value: 'mixed', disabled: true, selected: true }, '—') : null,
            h('option', { value: '', selected: font === '' }, '继承整表 · ' + (M.FONTS[el.font]?.label || M.FONTS.archivo.label)), fontOptions(font))),
        h('div', { class: 'grid2' },
          tableNumber('字号', 'pt', () => common(size) ?? '', (v) => set('fs')(Math.max(3, v)),
            { step: 0.5, min: 3, scrub: 0.1, icon: 'nfs', dragBase: () => size(cell), placeholder: '—', commitOnChange: !!track }),
          numInput('字重', () => common(weight) ?? '', (v) => set('weight')(Math.max(100, Math.min(1000, v))),
            { step: 10, min: 100, max: 1000, scrub: 4, pre: 'B', label: true, dragBase: () => weight(cell), placeholder: '—', commitOnChange: !!track })),
        h('div', { class: 'grid2' },
          alignment([['left', '', '靠左', 'tl'], ['center', '', '居中', 'tc'], ['right', '', '靠右', 'tr']], common((item) => item.align || el.align || 'left'), style('align'), '水平对齐'),
          alignment([['top', '', '顶部', 'vt'], ['middle', '', '垂直居中', 'vm'], ['bottom', '', '底部', 'vb']], common((item) => item.valign || el.valign || 'middle'), style('valign'), '垂直对齐')),
        h('div', { class: 'grid2' },
          tableColor('文字颜色', common((item) => normalizeTableColor(item.color || el.color || '#000')), set('color')),
          tableColor('填充', common((item) => normalizeTableColor(item.fill)), set('fill'), '无填充'))),
      h('div', { class: 'table-cell-actions' }, insertField, h('label', { class: 'check' }, wrapInput, '自动换行')),
    ];
  }
  // 颜色：黑 / 白 / 红 三个常用色 + 取色器；opts.none 时多一个“无”（值为空）
  const RED = '#d7262e';
  function colorField(label, get, set, opts) {
    const cur = String(get() || '').toLowerCase(), o = opts || {};
    const presets = [...(o.none ? [['', '', o.none, null, 'none']] : []), ['#000', '', '黑', null, '#000'], ['#ffffff', '', '白', null, '#ffffff'], [RED, '', '红', null, RED]];
    const norm = cur === '#000000' ? '#000' : cur;
    return h('div', { class: 'field' }, h('span', { class: 'lbl' }, label),
      h('div', { class: 'row' },
        seg(presets, presets.some((p) => p[0] === norm) ? norm : '__', (v) => { set(v); commitRender(); }, label),
        h('input', { type: 'color', class: 'color-pick', title: '其他颜色', value: /^#[0-9a-f]{6}$/i.test(cur) ? cur : '#000000', onInput: (e) => { set(e.target.value); renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() })));
  }
  // ---------- 条件显示：按字段的值决定这个元素印不印 ----------
  function fieldNames() {
    const out = [];
    const push = (k) => { k = String(k || '').replace(/^\{|\}$/g, '').trim(); if (k && !out.includes(k)) out.push(k); };
    Object.values(Store.data.specs).forEach((sp) => (sp.extra || []).forEach((x) => push(x.k)));
    M.tokensFor(curSpec()).forEach(push);
    (M.globals || []).forEach((g) => push(g.k));
    docVars().forEach(push);
    return out;
  }
  function fieldInput(get, set, ph) {
    const id = 'fl-' + M.uid();
    return h('div', null,
      h('input', { class: 'inp', list: id, value: get() || '', placeholder: ph || '字段名，如 市场', onInput: (e) => { set(e.target.value.trim().replace(/^\{|\}$/g, '')); renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() }),
      h('datalist', { id }, fieldNames().map((k) => h('option', { value: k }))));
  }
  // 在箱规库里：哪些箱规会印 / 换成哪张图
  function specsWhere(fn) {
    const all = Object.values(Store.data.specs);
    const base = dataCtx();
    return all.filter((sp) => fn(Object.assign({}, base, { spec: sp })));
  }
  function condSection(el) {
    const c = el.cond;
    const ops = M.COND_OPS;
    let body;
    if (!c) {
      body = [null,
        h('button', { class: 'btn btn-sm', type: 'button', style: 'align-self:flex-start', onClick: () => { el.cond = { field: '', op: 'eq', val: '' }; S.folds.cond = true; commitRender(); } }, '+ 添加条件')];
    } else {
      const ctx = dataCtx(), ok = M.condOK(el, Object.assign({}, ctx, { spec: ctx.spec || curSpec() }));
      const n = Object.keys(Store.data.specs).length, yes = c.field ? specsWhere((cx) => M.condOK(el, cx)) : [];
      body = [
        h('div', { class: 'cond-row' }, h('span', { class: 'cap' }, '当'), fieldInput(() => c.field, (v) => (c.field = v)),
          h('select', { class: 'inp', style: 'width:96px', onChange: (e) => { c.op = e.target.value; commitRender(); } }, ops.map(([k, t]) => h('option', { value: k, selected: c.op === k }, t)))),
        c.op === 'filled' || c.op === 'empty' ? null : h('input', { class: 'inp', value: c.val || '', placeholder: '值；多个用逗号分开，如 欧洲, 英国', onInput: (e) => { c.val = e.target.value; renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() }),
        h('span', { class: 'cap' }, '时才打印'),
        c.field ? h('div', { class: 'cond-state ' + (ok ? 'ok' : 'off') }, `${ctx.spec ? '当前箱规' : '未套用箱规'}：${ok ? '会印' : '不印'}`) : null,
        c.field && n ? h('span', { class: 'cap' }, `箱规库 ${n} 个里有 ${yes.length} 个会印${yes.length && yes.length <= 6 ? '：' + yes.map(specName).join('、') : ''}`) : null,
        h('button', { class: 'btn btn-sm btn-ghost', type: 'button', style: 'align-self:flex-start', onClick: () => { delete el.cond; commitRender(); } }, '删除条件')];
    }
    return fold(c && c.field ? '显示条件 · 已设置' : '显示条件', 'cond', !!c, ...body);
  }
  // ---------- 图片跟着字段切换 ----------
  async function pickVaryImage(cb) {
    const inp = $('#file-input'); inp.value = ''; inp.multiple = false;
    const doc = S.doc, board = curBoard(doc);
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try {
        const { src } = await readImageFile(f);
        if (imageDestinationIsCurrent(doc, board)) cb(src);
      } catch (e) { toast(e.message || '图片读不出来'); }
    };
    inp.click();
  }
  function varySection(el) {
    const vr = el.vary;
    let body;
    if (!vr) {
      body = [null,
        h('button', { class: 'btn btn-sm', type: 'button', style: 'align-self:flex-start', onClick: () => { el.vary = { field: '', rows: [], miss: 'default' }; S.folds.vary = true; commitRender(); } }, '+ 按字段换图片')];
    } else {
      const ctx = dataCtx(), cur = M.imgSrcFor(el, Object.assign({}, ctx, { spec: ctx.spec || curSpec() }));
      body = [
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '按哪个字段'), fieldInput(() => vr.field, (v) => (vr.field = v), '如 品牌、市场')),
        h('div', { class: 'vary-list' }, vr.rows.map((r, i) => h('div', { class: 'vary-row' + (cur.hit === r ? ' on' : '') },
          h('button', { class: 'vary-thumb', type: 'button', title: '换一张', onClick: () => pickVaryImage((src) => { r.src = src; commitRender(); }) }, r.src ? h('img', { src: r.src, alt: '' }) : '选图'),
          h('input', { class: 'inp', value: r.v, placeholder: '字段的值，如 欧洲', onInput: (e) => { r.v = e.target.value; renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() }),
          iconBtn('trash', '删除这一行', () => { vr.rows.splice(i, 1); commitRender(); }, 'btn-sm btn-ghost')))),
        h('button', { class: 'btn btn-sm', type: 'button', style: 'align-self:flex-start', onClick: () => pickVaryImage((src) => { vr.rows.push({ v: '', src }); commitRender(); setTimeout(() => { const l = document.querySelectorAll('.vary-row input'); if (l.length) l[l.length - 1].focus(); }, 30); }) }, '+ 添加一张图片'),
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, '都对不上时'), seg([['default', '', '用默认图片', 'eimage'], ['hide', '', '不印', 'eyeoff']], vr.miss || 'default', (v) => { vr.miss = v; commitRender(); }, '都对不上时')),
        vr.field ? h('div', { class: 'cond-state ' + (cur.vary ? 'ok' : 'off') }, cur.vary ? `当前箱规的“${vr.field}”是“${M.fieldVal(vr.field, Object.assign({}, ctx, { spec: ctx.spec || curSpec() }))}”，用对应的图片（高亮那行）` : `当前箱规的“${vr.field}”是“${M.fieldVal(vr.field, Object.assign({}, ctx, { spec: ctx.spec || curSpec() })) || '空'}”，没有对应的图片：${vr.miss === 'hide' ? '不印' : '用默认图片'}`) : null,
        h('button', { class: 'btn btn-sm btn-ghost', type: 'button', style: 'align-self:flex-start', onClick: () => { delete el.vary; commitRender(); } }, '不再按字段换图片')];
    }
    return fold(vr && vr.field ? '按字段换图片 · 已设置' : '按字段换图片', 'vary', !!vr, ...body);
  }
  // ---------- 图片 ----------
  function renderImagePanel(body, el) {
    const cropping = S.cropId === el.id;
    const adjusted = ['bri', 'con', 'sat'].some((k) => el[k] != null && el[k] !== 100) || el.gray || el.inv || el.thr != null || (el.opacity != null && el.opacity !== 100);
    const keepRatio = () => ensureAr(el, () => { const ar = el.crop ? (el.ar * el.crop.w) / el.crop.h : el.ar; el.h = M.r1(el.w / ar); commitRender(); });
    add(body,
      h('div', { class: 'sec' },
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', style: 'flex:1', onClick: () => pickImage(el) }, el.src ? '更换图片' : '上传图片'),
          el.src ? h('button', { class: 'btn' + (cropping ? ' btn-on' : ''), type: 'button', style: 'flex:1', title: '和 Figma 一样：拖框边改范围，拖图片换位置（双击图片或按 Enter 也能进入）', onClick: () => (cropping ? exitCrop() : enterCrop(el)) }, ic('crop'), cropping ? '完成裁切' : '裁切') : null),
        el.src ? h('div', { class: 'row' },
          el.crop ? h('button', { class: 'btn btn-sm', type: 'button', style: 'flex:1', onClick: () => { S.cropId = null; resetCrop(el); } }, '取消裁切') : null,
          h('button', { class: 'btn btn-sm', type: 'button', style: 'flex:1', title: '框的宽度不变，高度按图片比例', onClick: keepRatio }, '恢复图片比例'),
          iconBtn('flipx', '左右翻转', () => { el.flipX = !el.flipX; commitRender(); }, 'btn-sm' + (el.flipX ? ' btn-on' : '')),
          iconBtn('flipy', '上下翻转', () => { el.flipY = !el.flipY; commitRender(); }, 'btn-sm' + (el.flipY ? ' btn-on' : ''))) : null,
        null),
      varySection(el),
      el.src ? h('div', { class: 'sec' },
        h('div', { class: 'sec-h' }, h('span', { class: 'title' }, '调节'),
          adjusted ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { ['bri', 'con', 'sat', 'gray', 'inv', 'thr', 'opacity'].forEach((k) => delete el[k]); commitRender(); } }, '全部还原') : null),
        slider('亮度', () => (el.bri != null ? el.bri : 100), (v) => (el.bri = v), 0, 200, 1, '%'),
        slider('对比度', () => (el.con != null ? el.con : 100), (v) => (el.con = v), 0, 300, 1, '%'),
        slider('饱和度', () => (el.sat != null ? el.sat : 100), (v) => (el.sat = v), 0, 200, 1, '%'),
        slider('不透明度', () => (el.opacity != null ? el.opacity : 100), (v) => (el.opacity = v), 0, 100, 1, '%'),
        h('div', { class: 'grid2' },
          check('黑白（灰度）', () => el.gray, (v) => (el.gray = v)),
          check('反相', () => el.inv, (v) => (el.inv = v))),
        check('只留纯黑纯白', () => el.thr != null, (v) => { if (v) el.thr = 50; else delete el.thr; }),
        el.thr != null ? slider('黑白分界', () => el.thr, (v) => (el.thr = v), 1, 99, 1, '') : null,
        null) : null);
  }
  // ---------- 二维码 ----------
  function renderQrPanel(body, el) {
    const sym = el.sym || 'qr', isDM = sym !== 'qr', gs1 = sym === 'gs1dm';
    const ta = h('textarea', { class: 'inp', spellcheck: 'false', style: 'min-height:72px', value: el.data || '', placeholder: gs1 ? '(01)0{条码}(10){批号}' : '网址、货号、任意文字都可以', onInput: (e) => { el.data = e.target.value; renderCanvas(); checkpointSoon(); renderLeftIfLayersSoon(); }, onChange: () => renderRight() });
    const resolved = M.resolve(el.data || '', renderCtx(0));
    const n = nodes[el.id] && nodes[el.id]._qr, qerr = nodes[el.id] && nodes[el.id]._qrErr;
    const unresolved = /\{[^}]+\}/.test(resolved);
    const setSym = (v) => {
      if (v === 'gs1dm' && !/^\s*\(\d{2,4}\)/.test(el.data || '')) el.data = '(01)0{条码}';
      el.sym = v === 'qr' ? undefined : v; if (v === 'qr') delete el.sym; commitRender();
    };
    add(body,
      h('div', { class: 'sec' },
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, '码制'),
          seg([['qr', '', '二维码', 'eqr'], ['dm', '', 'DataMatrix', 'edm'], ['gs1dm', 'GS1', 'GS1 DataMatrix', 'edm']], sym, setSym, '码制')),
        null),
      h('div', { class: 'sec' },
        h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, isDM ? '编码内容' : '二维码内容'), null),
        ta,
        h('div', { class: 'chips' }, M.tokensFor(curSpec()).map((t) => h('button', { class: 'chip', type: 'button', onPointerdown: (e) => e.preventDefault(), onClick: () => {
          const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
          ta.value = ta.value.slice(0, a) + t + ta.value.slice(b); el.data = ta.value; ta.focus(); ta.setSelectionRange(a + t.length, a + t.length); renderCanvas(); checkpointSoon();
        } }, t))),
        resolved || qerr ? h('div', { class: 'note ' + (n ? (unresolved ? 'note-warn' : 'note-ok') : 'note-bad') },
          n ? (unresolved ? `扫出来是：${resolved}（还有字段没填，选一个箱规就会替换）` : `扫出来是：${resolved.length > 60 ? resolved.slice(0, 60) + '…' : resolved}`) : (qerr || '内容太长，放不进二维码。可以降低容错等级或减少内容。')) : null),
      h('div', { class: 'sec' },
        isDM ? null : h('div', { class: 'field' }, h('span', { class: 'lbl' }, '容错等级'),
          seg([['L', 'L', '7%'], ['M', 'M', '15%'], ['Q', 'Q', '25%'], ['H', 'H', '30%']], el.ec || 'M', (v) => { el.ec = v; commitRender(); }, '容错等级')),
        isDM ? null : null,
        check('四周留白', () => el.quiet !== false, (v) => (el.quiet = v)),
        n ? h('span', { class: 'cap', 'data-tip': isDM ? '码点 ≥ 0.5 mm' : '边长 ≥ 20 mm' }, isDM ? n.msg : `${n.n} × ${n.n} · v${n.version}`) : null));
  }

  // ---------- SVG 图标 ----------
  function svgElFrom(res, name) {
    const ratio = res.h / res.w, base = 30;
    const w = ratio > 1 ? M.r1(base / ratio) : base, hh = ratio > 1 ? base : M.r1(base * ratio);
    return { type: 'svg', name: name || 'SVG 图标', markup: res.markup, x: 0, y: 0, w, h: hh, rot: 0, color: null, parts: {}, keep: true };
  }
  async function importSvgFiles(files, at) {
    const list = Array.from(files || []).filter((f) => /\.svg$/i.test(f.name) || f.type === 'image/svg+xml');
    if (!list.length) { toast('请选择 .svg 文件。'); return; }
    const doc = S.doc, board = curBoard(doc);
    const made = [];
    for (const f of list) {
      try { made.push(svgElFrom(M.sanitizeSvg(await f.text()), f.name.replace(/\.svg$/i, ''))); }
      catch (e) { toast(`${f.name}：${e.message}`); }
    }
    if (!made.length || !imageDestinationIsCurrent(doc, board)) return;
    made.forEach((m, i) => { m.x = i * (m.w + 4); });
    insertModule({ make: () => made }, at);
    toast(made.length > 1 ? `已导入 ${made.length} 个 SVG。可在右侧“存为模块”保存成常用图标。` : '已导入 SVG。可以改颜色、隐藏部件，满意后点右侧“存为模块”。');
  }
  function pickSvg(onPicked) {
    const inp = h('input', { type: 'file', accept: '.svg,image/svg+xml', multiple: !onPicked });
    inp.onchange = () => (onPicked ? onPicked(inp.files[0]) : importSvgFiles(inp.files));
    inp.click();
  }
  function previewPart(el, idx) {
    const n = nodes[el.id]; if (!n) return;
    const svg = n.querySelector('svg'); if (!svg) return;
    M.svgParts(svg).forEach((p, i) => { p.style.opacity = idx == null || i === idx ? '' : '0.15'; });
  }
  function renderSvgPanel(body, el) {
    const parts = M.svgParts(M.svgNode(Object.assign({}, el, { parts: {}, color: null })));
    const ov = el.parts || (el.parts = {});
    const setPart = (i, patch) => { ov[i] = Object.assign({}, ov[i], patch); Object.keys(ov[i]).forEach((k) => ov[i][k] == null && delete ov[i][k]); if (!Object.keys(ov[i]).length) delete ov[i]; commitRender(); };
    const MAXP = 80;
    const list = h('div', { class: 'list', style: 'gap:2px' });
    parts.slice(0, MAXP).forEach((p, i) => {
      const o = ov[i] || {};
      list.appendChild(h('div', { class: 'row-item' + (o.hidden ? ' dim' : ''), style: 'cursor:default', onMouseenter: () => previewPart(el, i), onMouseleave: () => previewPart(el, null) },
        h('span', { class: 'kind' }, p.nodeName.toLowerCase()),
        h('div', { class: 'row-main' }, h('span', { class: 'row-t' }, `部件 ${i + 1}`)),
        h('select', { class: 'inp inp-sm', style: 'width:76px;height:26px', title: '这个部件的颜色', onChange: (e) => setPart(i, { color: e.target.value || null }) },
          h('option', { value: '' }, '跟随'), h('option', { value: '#000', selected: o.color === '#000' }, '黑'), h('option', { value: '#ffffff', selected: o.color === '#ffffff' }, '白')),
        h('button', { class: 'btn btn-sm btn-icon btn-ghost', type: 'button', title: o.hidden ? '显示这个部件' : '隐藏这个部件', onClick: () => setPart(i, { hidden: o.hidden ? null : true }) }, ic(o.hidden ? 'eyeoff' : 'eye'))));
    });
    const col = el.color || '';
    add(body,
      h('div', { class: 'sec' },
        h('label', { class: 'field' }, h('span', { class: 'lbl' }, '名称'), h('input', { class: 'inp', value: el.name || '', onInput: (e) => { el.name = e.target.value; checkpointSoon(); renderLeftIfLayersSoon(); } })),
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, '颜色'),
          h('div', { class: 'row' },
            seg([['', '', '原色', null, 'orig'], ['#000', '', '黑', null, '#000'], ['#ffffff', '', '白', null, '#ffffff']], ['#000', '#ffffff', ''].includes(col) ? col : '-', (v) => { el.color = v || null; commitRender(); }, 'SVG 颜色'),
            h('input', { type: 'color', class: 'color-pick', title: '其他颜色', value: /^#[0-9a-f]{6}$/i.test(col) ? col : '#000000', onInput: (e) => { el.color = e.target.value; renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() }))),
        h('div', { class: 'row' },
          h('button', { class: 'btn' + (el.flipX ? ' btn-on' : ''), type: 'button', style: 'flex:1', onClick: () => { el.flipX = !el.flipX; commitRender(); } }, '水平翻转'),
          h('button', { class: 'btn' + (el.flipY ? ' btn-on' : ''), type: 'button', style: 'flex:1', onClick: () => { el.flipY = !el.flipY; commitRender(); } }, '垂直翻转')),
        check('保持原图比例', () => el.keep !== false, (v) => (el.keep = v)),
        h('button', { class: 'btn', type: 'button', onClick: () => pickSvg(async (f) => {
          if (!f) return;
          try { const res = M.sanitizeSvg(await f.text()); el.markup = res.markup; el.parts = {}; el.h = M.r1(el.w * res.h / res.w); commitRender(); toast('已替换 SVG'); }
          catch (e) { toast(e.message); }
        }) }, '替换 SVG 文件')),
      h('div', { class: 'sec' },
        h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, `部件（${parts.length}）`), Object.keys(ov).length ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { el.parts = {}; commitRender(); } }, '全部恢复') : null),
        null,
        list,
        parts.length > MAXP ? h('span', { class: 'cap' }, `部件太多，只列出前 ${MAXP} 个。`) : null));
  }
  let llT; function renderLeftIfLayersSoon() { clearTimeout(llT); llT = setTimeout(renderLeftIfLayers, 300); }

  // ---------- 多选文字：和 Figma 一样，相同的值直接显示，不同的显示 Mix，改了就全部统一 ----------
  const MIX = { mix: true };
  const TDEF = { fs: 12, weight: 400, wdth: 100, ls: 0, lh: 1.15, color: '#000', font: 'roboto', align: 'left' };
  const normV = (k, v) => (k === 'color' ? (String(v).toLowerCase() === '#000' ? '#000000' : String(v).toLowerCase()) : k === 'font' && !M.FONTS[v] ? 'roboto' : String(v));
  const STYLE_KEYS = ['fs', 'weight', 'wdth', 'ls', 'color', 'font'];
  // 一个文字元素某项的值；段落里有几个字单独设置成不同的值，也算 Mix
  function textVal(el, k) {
    const base = el[k] != null ? el[k] : TDEF[k];
    if (STYLE_KEYS.includes(k) && el.segs && el.segs.some((sg) => sg.t && sg.st[k] != null && normV(k, sg.st[k]) !== normV(k, base))) return MIX;
    return base;
  }
  function commonVal(els, k) {
    let v;
    for (const el of els) { const x = textVal(el, k); if (x === MIX) return MIX; if (v === undefined) v = x; else if (normV(k, x) !== normV(k, v)) return MIX; }
    return v;
  }
  const firstVal = (els, k) => { for (const el of els) { const x = textVal(el, k); if (x !== MIX) return x; } return TDEF[k]; };
  function setTextAll(els, k, v) {
    els.forEach((el) => { if (STYLE_KEYS.includes(k)) setTextStyle(el, k, v); else el[k] = v; });
  }
  function multiNum(els, label, k, opt) {
    const shown = () => { const v = commonVal(els, k); return v === MIX ? '' : v; };
    const set = (v) => setTextAll(els, k, opt.clamp ? opt.clamp(v) : v);
    const inp = h('input', { class: 'inp', type: 'number', step: opt.step, min: opt.min, max: opt.max, value: shown(), placeholder: 'Mix', 'aria-label': label,
      onInput: (e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) { set(v); renderCanvas(); checkpointSoon(); } }, onChange: () => renderRight() });
    binds.push({ input: inp, get: shown });
    // 在 Mix 上拖动：从第一个元素的值开始，拖了就全部统一
    const get = () => { const v = commonVal(els, k); return v === MIX ? firstVal(els, k) : v; };
    const box = numberWithGrip(inp, get, (v) => { set(v); inp.value = v; renderCanvas(); }, opt);
    return h('div', { class: 'field' }, h('span', { class: 'lbl' }, label), box);
  }
  function multiTextSec(all) {
    const els = all.filter((e) => e.type === 'text');
    if (!els.length) return null;
    const font = commonVal(els, 'font'), color = commonVal(els, 'color'), align = commonVal(els, 'align');
    const fontSel = h('select', { class: 'inp', onChange: (e) => { setTextAll(els, 'font', e.target.value); commitRender(); } },
      font === MIX ? h('option', { value: '', selected: true, disabled: true, hidden: true }, 'Mix') : null,
      Object.keys(M.FONTS).map((k) => h('option', { value: k, selected: font !== MIX && font === k }, M.FONTS[k].label)));
    const cHex = color === MIX ? '' : String(color).toLowerCase();
    return h('div', { class: 'sec' },
      h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, `文字（${els.length} 个）`)),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, '字体'), fontSel),
      h('div', { class: 'grid2' },
        multiNum(els, '字号 pt', 'fs', { step: 0.5, min: 2, scrub: 0.25, icon: 'nfs', clamp: (v) => Math.max(2, v) }),
        multiNum(els, '字重', 'weight', { step: 10, min: 100, max: 1000, scrub: 4, pre: 'B' })),
      multiNum(els, '字宽 %', 'wdth', { min: 25, max: 151, step: 1, stepOnly: true, icon: 'textWidth', clamp: (v) => Math.max(25, Math.min(151, v)) }),
      h('div', { class: 'grid2' },
        multiNum(els, '行距', 'lh', { step: 0.01, min: 0.5, scrub: 0.005, icon: 'nlh', clamp: (v) => Math.max(0.5, v) }),
        multiNum(els, '字距 em', 'ls', { step: 0.005, scrub: 0.001, icon: 'nls' })),
      h('div', { class: 'field' }, h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '颜色'), color === MIX ? h('span', { class: 'cap' }, 'Mix') : null),
        h('div', { class: 'row' },
          seg([['#000', '', '黑', null, '#000'], ['#ffffff', '', '白', null, '#ffffff']], cHex === '#ffffff' ? '#ffffff' : cHex === '#000' || cHex === '#000000' ? '#000' : '', (v) => { setTextAll(els, 'color', v); commitRender(); }, '文字颜色'),
          h('input', { type: 'color', class: 'color-pick', title: '其他颜色', value: /^#[0-9a-f]{6}$/i.test(cHex) ? cHex : '#000000', onInput: (e) => { setTextAll(els, 'color', e.target.value); renderCanvas(); checkpointSoon(); }, onChange: () => renderRight() }))),
      h('div', { class: 'field' }, h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '文字对齐'), align === MIX ? h('span', { class: 'cap' }, 'Mix') : null),
        seg([['left', '', '靠左', 'tl'], ['center', '', '居中', 'tc'], ['right', '', '靠右', 'tr']], align === MIX ? '' : align, (v) => { setTextAll(els, 'align', v); commitRender(); }, '文字对齐')));
  }
  // 对齐一排图标（像 Figma 放在属性面板最上面）：选一个对齐到唛头，选多个互相对齐
  function alignBar(n) {
    const b = (icn, t, fn, dis) => h('button', { class: 'btn btn-icon btn-ghost', type: 'button', title: t, 'aria-label': t, disabled: dis, onClick: fn }, ic(icn));
    const units = selUnits().length;
    const to = units === 1 ? '（对齐到唛头）' : '';
    return h('div', { class: 'align-bar', role: 'toolbar', 'aria-label': '对齐' },
      b('al', '左对齐' + to, () => align('l')), b('ach', '水平居中' + to, () => align('ch')), b('ar', '右对齐' + to, () => align('r')),
      h('span', { class: 'vsep' }),
      b('at', '顶对齐' + to, () => align('t')), b('acv', '垂直居中' + to, () => align('cv')), b('ab', '底对齐' + to, () => align('b')),
      h('span', { class: 'vsep' }),
      b('dh', '水平等距（选 3 个以上）', () => distribute('h'), units < 3), b('dv', '垂直等距（选 3 个以上）', () => distribute('v'), units < 3));
  }
  // 字体下拉：分成无衬线、衬线两组
  function fontOptions(cur) {
    const ks = Object.keys(M.FONTS), og = (label, list) => h('optgroup', { label }, list.map((k) => h('option', { value: k, selected: cur === k }, M.FONTS[k].label)));
    return [og('无衬线', ks.filter((k) => !M.FONTS[k].serif)), og('衬线', ks.filter((k) => M.FONTS[k].serif))];
  }
  function renderMultiPanel(body, els) {
    add(body,
      h('div', { class: 'sec-h' }, h('span', { class: 'title' }, selGroup() ? `组 · ${els.length} 个元素` : `已选 ${els.length} 个元素`), h('div', { class: 'row', style: 'gap:2px' },
        iconBtn('plus', '把这几个元素存为模块', () => openSaveAsModule(els), 'btn-sm btn-ghost'),
        selGroup() ? iconBtn('ungroup', '取消编组（⇧⌘G）', ungroupSel, 'btn-sm btn-ghost') : iconBtn('group', '编组（⌘G）', groupSel, 'btn-sm btn-ghost'),
        iconBtn('copy', '复制一份（⌘D）', () => duplicateSel(3), 'btn-sm btn-ghost'),
        iconBtn('trash', '删除', deleteSel, 'btn-sm btn-ghost btn-danger'))),
      alignBar(els.length),
      selUnits().length > 1 ? seg([[false, '', '互相对齐', 'alSel'], [true, '', '对齐到唛头', 'alMark']], S.alignToMark, (v) => { S.alignToMark = v; renderRight(); }, '对齐参照') : null,
      multiTextSec(els),
      h('div', { class: 'sec' },
        h('span', { class: 'lbl' }, '统一设置'),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', style: 'flex:1', onClick: () => rotateSel(90) }, '全部 +90°'), h('button', { class: 'btn', type: 'button', style: 'flex:1', onClick: () => reorder(2) }, '置于顶层'), h('button', { class: 'btn', type: 'button', style: 'flex:1', onClick: () => reorder(-2) }, '置于底层'))),
    );
  }

  const markPresets = () => (Store.data.settings || {}).markPresets || DEFAULT_MARK_PRESETS;
  function renderMarkPresets(mk, portrait) {
    const list = markPresets();
    const save = async (next) => { await Store.putSettings({ markPresets: next }); renderRight(); };
    const same = (p) => Math.max(p.w, p.h) === Math.max(mk.w, mk.h) && Math.min(p.w, p.h) === Math.min(mk.w, mk.h);
    const cur = list.findIndex(same);
    const sel = h('select', { class: 'inp', 'aria-label': '常用尺寸', onChange: (e) => {
      const v = e.target.value;
      if (v === 'save') {
        e.target.value = cur >= 0 ? String(cur) : '';
        const n = prompt(`把当前尺寸 ${mk.w} × ${mk.h} mm 存为常用尺寸。\n可以起个名字（比如“客户A 侧唛”），不填也行：`, '');
        if (n === null) return;
        if (list.some((p) => same(p) && (p.n || '') === n.trim())) { toast('这个尺寸已经在列表里了。'); return; }
        save(list.concat([Object.assign({ w: mk.w, h: mk.h }, n.trim() ? { n: n.trim() } : {})]));
      } else if (v === 'del') { e.target.value = String(cur); if (cur >= 0 && confirm(`从常用尺寸里删掉 ${list[cur].n || ''} ${list[cur].w}×${list[cur].h}？`)) save(list.filter((_, j) => j !== cur)); }
      else if (v === 'reset') { e.target.value = cur >= 0 ? String(cur) : ''; if (confirm('把常用尺寸恢复成默认列表？')) save(null); }
      else if (v !== '') { const p = list[+v], a = Math.max(p.w, p.h), b = Math.min(p.w, p.h); [mk.w, mk.h] = portrait ? [b, a] : [a, b]; fitZoom(); commitRender(); }
    } },
      h('option', { value: '', selected: cur < 0 }, cur < 0 ? `自定义 ${mk.w}×${mk.h}` : '常用尺寸'),
      list.map((p, i) => h('option', { value: String(i), selected: i === cur }, `${p.n ? p.n + '  ' : ''}${p.w} × ${p.h} mm`)),
      h('option', { disabled: true }, '──────────'),
      cur < 0 ? h('option', { value: 'save' }, '把当前尺寸存为常用…') : h('option', { value: 'del' }, '从常用里删掉这个尺寸'),
      (Store.data.settings || {}).markPresets ? h('option', { value: 'reset' }, '恢复默认列表') : null);
    return sel;
  }
  // 常用排列（每行几个 × 每页几行），和常用尺寸一样可以增删
  const DEFAULT_GRID_PRESETS = [{ c: 1, r: 1 }, { c: 1, r: 2 }, { c: 2, r: 2 }, { c: 2, r: 3 }, { c: 2, r: 4 }, { c: 3, r: 3 }, { c: 3, r: 4 }];
  const gridPresets = () => (Store.data.settings || {}).gridPresets || DEFAULT_GRID_PRESETS;
  function renderGridPresets(L, relayout) {
    const list = gridPresets();
    const save = async (next) => { await Store.putSettings({ gridPresets: next }); renderRight(); };
    const label = (p) => (p.n ? `${p.n} ` : '') + `${p.c}×${p.r}=${p.c * p.r}`;
    const chips = h('div', { class: 'chips' }, list.map((p, i) => h('span', { class: 'preset' },
      h('button', { class: 'chip' + (+L.cols === p.c && +L.rows === p.r ? ' chip-on' : ''), type: 'button', title: `每行 ${p.c} 个，每页 ${p.r} 行，一页 ${p.c * p.r} 个`, onClick: () => { L.cols = p.c; L.rows = p.r; relayout(); } }, label(p)),
      h('button', { class: 'preset-x', type: 'button', title: '删除这个排列', 'aria-label': `删除排列 ${label(p)}`, onClick: () => save(list.filter((_, j) => j !== i)) }, '×'))));
    return h('div', { class: 'field' }, chips,
      h('div', { class: 'row', style: 'gap:4px' },
        h('button', { class: 'btn btn-sm', type: 'button', onClick: () => {
          const c = Math.max(1, parseInt(L.cols, 10) || 1), r = Math.max(1, parseInt(L.rows, 10) || 1);
          const n = prompt(`把当前排列 ${c} × ${r}（一页 ${c * r} 个）存为常用排列。\n可以起个名字（比如“A4 八个”），不填也行：`, '');
          if (n === null) return;
          if (list.some((p) => p.c === c && p.r === r && (p.n || '') === n.trim())) { toast('这个排列已经在列表里了。'); return; }
          save(list.concat([Object.assign({ c, r }, n.trim() ? { n: n.trim() } : {})]));
        } }, ic('plus'), '存为常用排列'),
        (Store.data.settings || {}).gridPresets ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { if (confirm('把常用排列恢复成默认列表？')) save(null); } }, '恢复默认') : null));
  }
  function renderMarkPanel(body) {
    const mk = S.doc.mark;
    const portrait = mk.h > mk.w;
    const multi = S.doc.boards.length > 1 && !S.moduleEdit;
    add(body,
      h('div', { class: 'sec mark-size' },
        h('div', { class: 'sec-h' }, h('span', { class: 'title' }, multi ? `${curBoard(S.doc).name}的尺寸` : '唛头尺寸')),
        h('div', { class: 'grid2' },
          numInput('宽 mm', () => mk.w, (v) => (mk.w = Math.max(10, v)), { pre: 'W', step: 1, min: 10, scrub: 0.25 }),
          numInput('高 mm', () => mk.h, (v) => (mk.h = Math.max(10, v)), { pre: 'H', step: 1, min: 10, scrub: 0.25 })),
        renderMarkPresets(mk, portrait),
        h('div', { class: 'row', style: 'gap:6px' },
          h('div', { style: 'flex:1' }, seg([['land', '', '横版', 'pgLand'], ['port', '', '竖版', 'pgPort']], portrait ? 'port' : 'land', (v) => { if ((v === 'port') !== portrait) swapMark(false); }, '唛头方向')),
          iconBtn('rot', '连同内容一起转 90°', () => swapMark(true))),
        null),
      h('div', { class: 'sec' },
        h('span', { class: 'title' }, '外框与边距'),
        check('印外框线', () => mk.border.on, (v) => (mk.border.on = v)),
        mk.border.on ? h('div', { class: 'grid2' },
          numInput('线宽 mm', () => mk.border.width, (v) => (mk.border.width = Math.max(0.1, v)), { step: 0.1, min: 0.1, scrub: 0.02, icon: 'nsw', label: true }),
          numInput('圆角 mm', () => mk.border.radius || 0, (v) => (mk.border.radius = Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon: 'nrad', label: true })) : null,
        numInput('安全边距 mm', () => mk.safe, (v) => (mk.safe = Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon: 'nsafe' }),
        null),
    );
  }

  // ---------------- 打印前检查 ----------------
  // lv: bad（几乎肯定印错）/ warn（可能有问题）/ info（提示）。go: 点了跳到那一面、选中那个元素
  const TOK_RE = /\{[^{}\n]+\}/g;
  const AUTO_FIELDS = new Set(['序号', '总数', '日期', '年', '月', '日']);
  function elementTokens(el) {
    const value = el.type === 'text' ? el.text : el.type === 'barcode' ? el.code : el.type === 'qr' ? el.data : el.type === 'table' ? tableText(el) : '';
    return String(value || '').match(TOK_RE) || [];
  }
  function editableFields(elements) {
    const fields = elements.filter((el) => !el.hidden).flatMap(elementTokens).map(M.tokBase);
    return [...new Set(fields)].filter((key) => !AUTO_FIELDS.has(key));
  }
  function updateFieldValueInput(row, key, context) {
    const token = `{${key}}`;
    const fromData = M.resolve(token, { ...context, vars: null });
    const linked = fromData !== token && fromData !== '';
    const specValue = context.spec ? M.resolve(token, { spec: context.spec, globals: [] }) : token;
    const source = specValue !== token && specValue !== '' ? '来自箱规' : '来自全局设置';
    const input = row.querySelector('input'), badge = row.querySelector('.quick-field-source');
    if (linked && badge.getAttribute('aria-label') !== source) {
      badge.replaceChildren(ic(source === '来自箱规' ? 'nspec' : 'settings'));
      badge.setAttribute('aria-label', source);
      badge.dataset.tip = source;
    }
    badge.hidden = !linked;
    input.readOnly = linked;
    if (linked) input.dataset.tip = source; else delete input.dataset.tip;
    if (input !== document.activeElement || linked) input.value = linked ? fromData : (Object.hasOwn(context.vars || {}, key) ? context.vars[key] : '');
  }
  function fieldValueInput(key, context, onInput) {
    const row = h('label', { class: 'field quick-field' },
      h('span', { class: 'sec-h' }, h('span', { class: 'lbl' }, key), h('span', { class: 'quick-field-source', role: 'img' })),
      h('input', { class: 'inp', type: 'text', spellcheck: 'false', 'aria-label': key, 'data-field-key': key,
        onFocus: () => { if (S.mode === 'design') endEdit(false); },
        placeholder: '填写' + key, onInput: (e) => {
          const vars = { ...S.doc.lay.vars, [key]: e.target.value };
          if (!vars[key]) delete vars[key];
          S.doc.lay.vars = vars;
          onInput(); checkpointSoon();
        } }));
    updateFieldValueInput(row, key, context);
    return row;
  }
  function renderQuickContent(body, panel, selection) {
    const board = curBoard(S.doc), context = dataCtx();
    const fields = editableFields(board.els);
    const related = new Set(editableFields(selection));
    const shown = S.allFieldsOpen ? fields : fields.filter((key) => related.has(key));
    if (!panel) {
      const addText = () => {
        endEdit(false);
        const target = curBoard(S.doc), { w, h, safe } = target.mark;
        const inset = Math.min(Math.max(safe || 0, 5), w * .2, h * .2);
        revealBoard(target);
        finishCreate({ tool: 'text', sx: inset, sy: target.els.length ? inset : h * .4 });
      };
      panel = h('section', { class: 'sec quick-content', 'aria-label': '填写唛头内容' },
        h('div', { class: 'sec-h' }, h('span', { class: 'title' }, '唛头内容'),
          h('button', { class: 'btn btn-sm quick-add', type: 'button', onClick: addText }, ic('plus'), '添加文字')),
        h('button', { class: 'btn btn-sm quick-fields-toggle', type: 'button', 'aria-controls': 'quick-field-list', onClick: () => {
          S.allFieldsOpen = !S.allFieldsOpen;
          renderRight(); savePrefs();
        } }, '填写全部字段', ic('down')),
        h('div', { id: 'quick-field-list', class: 'quick-fields' }));
      body.prepend(panel);
    }
    panel.hidden = !fields.length && selection.length > 0;
    panel.querySelector('.quick-add').classList.toggle('btn-primary', !board.els.length);
    const toggle = panel.querySelector('.quick-fields-toggle');
    toggle.hidden = !fields.length;
    toggle.setAttribute('aria-expanded', String(S.allFieldsOpen));

    // 选中元素时保持现有输入框和 Tab 顺序，仅更新相关字段的高亮。
    const list = panel.querySelector('.quick-fields');
    const existing = new Map([...list.children].map((row) => [row.querySelector('input').dataset.fieldKey, row]));
    existing.forEach((row, key) => { if (!shown.includes(key)) row.remove(); });
    shown.forEach((key, i) => {
      const row = existing.get(key) || fieldValueInput(key, context, renderCanvas);
      if (list.children[i] !== row) list.insertBefore(row, list.children[i] || null);
      if (existing.has(key)) updateFieldValueInput(row, key, context);
      row.classList.toggle('is-related', related.has(key));
    });
  }
  function elName(el) {
    const kind = KIND[el.type] || '元素';
    if (el.type === 'text') { const t = (el.text || '').split('\n')[0].trim(); return `文字“${t.length > 14 ? t.slice(0, 14) + '…' : t || '空'}”`; }
    return kind;
  }
  // 唛头里用到、但箱规 / 全局字段里都没有的字段（比如 {PO号} {柜号}）：打印前在右栏填写，只对这个唛头文件有效
  function docVars(doc = S.doc, boards = doc.boards) {
    const known = new Set(M.SPEC_FIELDS.map((f) => f.t).concat(['尺寸', '尺寸*', '尺寸X', '体积', '序号', '总数', '日期', '年', '月', '日']));
    (doc.data?.globals || M.globals || []).forEach((g) => g.k && known.add(g.k));
    const specs = doc.boards.map((b, i) => dataCtx(i, doc).spec);
    Object.values(Store.data.specs).concat(specs).forEach((sp) => sp && (sp.extra || []).forEach((x) => x.k && known.add(x.k)));
    const out = [];
    boards.forEach((b) => b.els.forEach((el) => {
      if (el.hidden) return;
      elementTokens(el).forEach((t) => { const k = M.tokBase(t); if (!known.has(k) && !out.includes(k)) out.push(k); });
    }));
    return out;
  }
  function varsSection(refresh) {
    const ks = docVars(); if (!ks.length) return null;
    return h('div', { class: 'sec' },
      h('span', { class: 'title' }, '自定义字段'),
      ks.map((k) => fieldValueInput(k, dataCtx(), refresh)));
  }
  function boardHasContent(board) {
    return board.mark.border?.on || board.els.some((el) => !el.hidden && (el.type !== 'text' || (el.text || '').trim()));
  }
  // 送印成功后记录本次输出，继续编辑时仍使用提交前的流水号和页码。
  const currentPrintDocumentId = () => activeTab()?.project?.documentId || S.doc.id;
  function lastPrint() { return ((Store.data.settings || {}).printLog || []).find((x) => x.docId === currentPrintDocumentId()); }
  function printLogEntries(plan, ranges) {
    const stats = new Map();
    plan.items.forEach((item, i) => {
      const page = Math.floor(i / plan.per);
      if (!item || (ranges && !ranges.some((r) => page >= r.from && page <= r.to))) return;
      const { source, set, groupIndex, bi, ctx } = item;
      if (!stats.has(source)) stats.set(source, { total: 0, boxes: new Set(), pages: new Set(), specs: new Set(), min: set, max: set });
      const s = stats.get(source);
      s.total++;
      s.boxes.add(`${groupIndex}:${set}`); s.pages.add(page);
      s.specs.add(source.doc.boards[bi].name + (ctx.spec ? ' · ' + specName(ctx.spec) : ''));
      s.min = Math.min(s.min, set); s.max = Math.max(s.max, set);
    });
    return [...stats].map(([{doc, lay, documentId}, s]) => ({
      id: M.uid(), at: Date.now(), docId: documentId, doc: fileName(doc), specs: [...s.specs],
      sets: s.boxes.size, total: s.total, pages: s.pages.size, from: M.serial(lay, s.min), to: M.serial(lay, s.max),
      next: (parseInt(lay.start, 10) || 0) + (s.max + 1) * (parseInt(lay.step, 10) || 1),
    }));
  }
  const fmtTime = (t) => { const d = new Date(t), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  function openPrintLog() {
    const log = (Store.data.settings || {}).printLog || [];
    let q = '';
    const list = h('div', { class: 'plog' });
    const draw = () => {
      list.innerHTML = '';
      const rows = log.filter((x) => !q || (x.doc + ' ' + x.specs.join(' ')).toLowerCase().includes(q));
      if (!rows.length) list.appendChild(h('div', { class: 'cap', style: 'padding:16px;text-align:center' }, log.length ? '没有找到' : '空'));
      rows.forEach((x) => list.appendChild(h('div', { class: 'plog-it' },
        h('div', { class: 'plog-top' }, h('span', { class: 'plog-doc' }, x.doc), h('span', { class: 'cap' }, fmtTime(x.at))),
        h('div', { class: 'cap' }, x.specs.join('、')),
        h('div', { class: 'cap' }, `${x.sets} 箱 · ${x.total} 张 · ${x.pages} 页 · 流水号 ${x.from}–${x.to}`),
        x.docId === currentPrintDocumentId() ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { S.doc.lay.start = x.next; closeModal(); if (S.mode !== 'layout') setMode('layout'); else { renderSheets(); renderRight(); renderToolbar(); } checkpoint(); toast(`流水号从 ${M.serial(S.doc.lay, 0)} 开始`); } }, `接着这次印（从 ${String(x.next).padStart(+S.doc.lay.pad || 1, '0')} 开始）`) : null)));
    };
    const inp = h('input', { class: 'inp', placeholder: '搜索唛头文件或货号', onInput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } });
    openModal((m) => add(m, h('div', { class: 'modal-h' }, h('span', { class: 'title' }, '打印记录'), h('span', { class: 'cap' }, `最近 ${log.length} 次，保存在软路由上，所有电脑共用`)), inp, list,
      h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn', type: 'button', onClick: closeModal }, '关闭'))));
    draw();
  }
  function preflight(plan, renderedIssues = plan.sources.length === 1 ? S.domIssues || [] : []) {
    const out = [], seen = new Set();
    const push = (o) => { if (seen.has(o.msg)) return; seen.add(o.msg); out.push(o); };
    const sc = plan.scale || 1, combined = plan.sources.length > 1;
    plan.sources.forEach((source) => {
      const prefix = combined ? `「${fileName(source.doc)}」` : '';
      source.groups.forEach((group) => group.faces.forEach(({b, i}) => {
        const ctx = { ...itemCtx(source, i, group), sn: M.serial(source.lay, group.start), total: group.total };
        const nm = prefix + (source.doc.boards.length > 1 ? b.name + '：' : '');
        const vis = b.els.filter((e) => !e.hidden && M.condOK(e, ctx));
        if (!boardHasContent(b)) push({ lv: 'warn', msg: `${nm || '唛头'}还没有内容`, bi: i, fix: 'content' });
        const mk = b.mark, sf = +mk.safe || 0;
        vis.forEach((el) => {
          const go = { bi: i, id: el.id }, bx = M.aabb(el), who = `${nm}${elName(el)}`;
          if (bx.x < -0.05 || bx.y < -0.05 || bx.x + bx.w > mk.w + 0.05 || bx.y + bx.h > mk.h + 0.05) push(Object.assign({ lv: 'bad', msg: `${who} 超出了唛头边界，超出的部分不会印出来` }, go));
          else if (sf && (bx.x < sf - 0.05 || bx.y < sf - 0.05 || bx.x + bx.w > mk.w - sf + 0.05 || bx.y + bx.h > mk.h - sf + 0.05)) push(Object.assign({ lv: 'warn', msg: `${who} 进入了 ${sf} mm 安全边距，裁切时可能被切到` }, go));
          if (el.type === 'text') {
            const fss = [el.fs || 12].concat(M.segsOf(el).filter((sg) => sg.t.trim() && sg.st && sg.st.fs).map((sg) => sg.st.fs));
            const minPt = Math.min(...fss) * sc;
            if (minPt < 6) push(Object.assign({ lv: 'warn', msg: `${who} 印出来只有 ${M.r1(minPt)} pt，字太小可能看不清` }, go));
          }
          if (el.type === 'barcode' && (el.fmt || 'ean13') === 'ean13' && el.w * sc < 29.8) push(Object.assign({ lv: 'warn', msg: `${nm}EAN-13 条码印出来宽 ${M.r1(el.w * sc)} mm，小于标准的 80%（约 30 mm），扫码枪可能扫不出` }, go));
          if (el.type === 'barcode' && (el.fmt || '') === 'itf14' && el.w * sc < 70) push(Object.assign({ lv: 'warn', msg: `${nm}ITF-14 箱码印出来宽 ${M.r1(el.w * sc)} mm，纸箱上一般要 70 mm 以上才好扫` }, go));
          if (el.type === 'image' && el.src) {
            const im = new Image(); im.src = el.src;
            if (im.naturalWidth) {
              const px = im.naturalWidth * (el.crop ? el.crop.w : 1), dpi = px / ((el.w * sc) / 25.4);
              if (dpi < 150) push(Object.assign({ lv: 'warn', msg: `${nm}图片分辨率只有约 ${Math.round(dpi)} dpi，印出来会发虚（建议 200 以上）` }, go));
            }
          }
          const optionalFields = el.type === 'text' && el.hideEmpty !== false && Array.isArray(el.optionalFields) ? el.optionalFields : [];
          const empty = [...new Set(elementTokens(el))].filter((t) => M.isEmptyTok(t, ctx) && !optionalFields.includes(M.tokBase(t)));
          if (!ctx.spec) {
            const missing = [...new Set(empty.map(M.tokBase))];
            if (missing.length) push({ lv: 'bad', msg: `${nm}${missing.join('、')}待填写`, bi: i, fix: 'content', field: missing[0] });
            return;
          }
          const tag = `【${specName(ctx.spec)}】`;
          if (el.type === 'text') {
            if (empty.length) {
              const hide = el.hideEmpty !== false;
              push({ ...go, lv: hide ? 'warn' : 'bad', msg: `${tag}${nm}${empty.map(M.tokBase).join('、')}待填写，${hide ? '对应行会跳过' : '将印出占位符'}`, fix: 'content', field: M.tokBase(empty[0]) });
            }
          } else if (el.type === 'barcode') {
            const r = M.barcode(el.fmt || 'ean13', M.resolve(el.code, ctx));
            if (!r.ok) push(Object.assign({ lv: 'bad', msg: `${tag}${nm}条码印不出来：${/\{[^{}\n]+\}/.test(M.resolve(el.code, ctx)) ? '箱规里没填条码' : r.msg}` }, go));
            else if (r.fixed) push(Object.assign({ lv: 'warn', msg: `${tag}${nm}${r.msg}` }, go));
          } else if (el.type === 'qr') {
            const d = M.resolve(el.data || '', ctx);
            if ((d.match(TOK_RE) || []).some((t) => M.isEmptyTok(t, ctx))) push(Object.assign({ lv: 'bad', msg: `${tag}${nm}二维码里有字段没有内容` }, go));
          } else if (el.type === 'table') {
            if (empty.length) push(Object.assign({ lv: 'warn', msg: `${tag}${nm}表格里 ${empty.join(' ')} 没有内容，那一格会空着` }, go));
          }
        });
      }));
    });
    if (plan.overflow) push({ lv: 'bad', msg: '排版超出了页边距，靠外的唛头会被裁掉' });
    renderedIssues.forEach(push);
    const order = { bad: 0, warn: 1, info: 2 };
    return out.sort((a, b) => order[a.lv] - order[b.lv]);
  }
  function goIssue(x) {
    if (x.bi == null) return;
    setMode('design');
    if (x.bi !== S.doc._bi) switchBoard(x.bi);
    if (x.fix === 'content') {
      S.sel = [];
      if (x.field) S.allFieldsOpen = true;
      renderAll(); savePrefs();
      const input = [...$('#right-body').querySelectorAll('[data-field-key]')].find((node) => node.dataset.fieldKey === x.field);
      (input || $('#right-body .quick-content button'))?.focus();
    } else if (x.id) { S.sel = [x.id]; renderAll(); }
  }
  let pfOpenInfo = false;
  function preflightSection(plan) {
    const list = preflight(plan);
    const bad = list.filter((x) => x.lv === 'bad').length, warn = list.filter((x) => x.lv === 'warn').length, info = list.filter((x) => x.lv === 'info');
    const sec = h('div', { class: 'sec pf' });
    const status = bad ? `${bad} 个问题` : warn ? `${warn} 个提醒` : '打印前检查通过';
    sec.appendChild(h('div', { class: 'sec-h' }, h('span', { class: 'title' }, '打印前检查'),
      h('span', { class: 'pf-sum ' + (bad ? 'is-bad' : warn ? 'is-warn' : 'is-ok'), role: 'img', 'aria-label': status, 'data-tip': status }, ic(bad || warn ? 'attention' : 'passed'))));
    (pfOpenInfo ? list.slice(0, 30) : list.filter((x) => x.lv !== 'info').slice(0, 2)).forEach((x) => sec.appendChild(h('button', { class: 'pf-item pf-' + x.lv, type: 'button', disabled: x.bi == null, onClick: () => goIssue(x) },
      h('span', { class: 'pf-dot', 'aria-hidden': 'true' }), h('span', null, x.msg))));
    if (bad + warn > 2 || info.length) sec.appendChild(h('button', { class: 'btn btn-sm btn-ghost', type: 'button', style: 'align-self:flex-start', 'aria-expanded': String(pfOpenInfo), onClick: () => { pfOpenInfo = !pfOpenInfo; renderRight(); } }, pfOpenInfo ? '收起检查详情' : '展开检查详情'));
    return sec;
  }

  // ---------------- 批量打印：选箱规 ----------------
  function openSpecPicker(onPick, exclude) {
    const specs = Object.values(Store.data.specs).sort((a, b) => specName(a).localeCompare(specName(b), 'zh'));
    const picked = new Set();
    let q = '';
    openModal((m) => {
      m.classList.add('modal-wide');
      const list = h('div', { class: 'list pick-list' });
      const cnt = h('span', { class: 'cap', role: 'status' });
      const okBtn = h('button', { class: 'btn btn-primary', type: 'button', onClick: () => { closeModal(); onPick(specs.filter((s) => picked.has(s.id))); } }, '加入');
      const draw = () => {
        list.innerHTML = '';
        const shown = specs.filter((s) => !q || JSON.stringify(s).toLowerCase().includes(q));
        if (!shown.length) list.appendChild(h('p', { class: 'cap' }, specs.length ? '没有找到' : '空'));
        shown.forEach((s) => {
          const had = exclude && exclude.has(s.id);
          list.appendChild(h('label', { class: 'check pick-row' + (had ? ' is-had' : '') },
            h('input', { type: 'checkbox', checked: picked.has(s.id), disabled: had, onChange: (e) => { e.target.checked ? picked.add(s.id) : picked.delete(s.id); upd2(); } }),
            h('span', { class: 'row-t', style: 'flex:1' }, specName(s)),
            h('span', { class: 'cap' }, had ? '已在列表里' : (s.ctns ? `${s.ctns} 箱 · ` : '') + specSummary(s))));
        });
      };
      const upd2 = () => { cnt.textContent = `已选 ${picked.size} 个`; okBtn.disabled = !picked.size; okBtn.textContent = `加入 ${picked.size} 个`; };
      add(m,
        h('div', { class: 'modal-h' }, h('span', { class: 'title' }, '选择要批量打印的箱规'), null),
        h('div', { class: 'row' },
          h('input', { class: 'inp', type: 'search', 'aria-label': '搜索箱规', placeholder: '搜索货号、品名、颜色…', onInput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } }),
          h('button', { class: 'btn', type: 'button', onClick: () => { const sh = specs.filter((s) => (!q || JSON.stringify(s).toLowerCase().includes(q)) && !(exclude && exclude.has(s.id))); const all = sh.every((s) => picked.has(s.id)); sh.forEach((s) => all ? picked.delete(s.id) : picked.add(s.id)); draw(); upd2(); } }, '全选 / 取消')),
        list,
        h('div', { class: 'row', style: 'justify-content:space-between' }, cnt, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'), okBtn)));
      draw(); upd2();
    });
  }
  function ensureBatch() {
    const L = S.doc.lay;
    if (!L.batch) L.batch = { on: false, rows: [], serial: 'each', newPage: false };
    if (!L.batch.rows) L.batch.rows = [];
    return L.batch;
  }
  function addBatchSpecs(specs) {
    const B = ensureBatch();
    specs.forEach((s) => { if (!B.rows.some((r) => r.specId === s.id)) B.rows.push({ specId: s.id, sets: parseInt(s.ctns, 10) || 1 }); });
  }
  function batchSection(relayout, refresh) {
    const B = ensureBatch();
    const sec = h('div', { class: 'sec' });
    const rows = h('div', { class: 'list', style: 'gap:6px' });
    B.rows.forEach((r, i) => {
      const sp = batchSpec(r);
      const set = (v) => { if (Number.isSafeInteger(v) && v >= 0 && r.sets !== v) { r.sets = v; refresh(); } };
      const inp = h('input', { class: 'inp inp-sm', type: 'number', min: 0, step: 1, value: r.sets, style: 'width:64px;text-align:center', 'aria-label': '箱数',
        onInput: () => set(inp.valueAsNumber), onBlur: () => { inp.value = r.sets; } });
      rows.appendChild(h('div', { class: 'batch-row' + (sp ? '' : ' is-missing') },
        h('span', { class: 'batch-n' }, i + 1),
        h('div', { style: 'flex:1;min-width:0;display:flex;flex-direction:column' },
          h('span', { class: 'row-t', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, sp ? specName(sp) : '（箱规已删除）'),
          sp ? h('span', { class: 'cap', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, specSummary(sp)) : null),
        inp, h('span', { class: 'cap' }, '箱'),
        iconBtn('trash', '从列表里去掉', () => { B.rows.splice(i, 1); relayout(); }, 'btn-sm btn-ghost')));
    });
    if (!B.rows.length) rows.appendChild(h('p', { class: 'cap', style: 'margin:0' }, '空'));
    const exclude = new Set(B.rows.map((r) => r.specId));
    add(sec, rows,
      h('div', { class: 'row' },
        h('button', { class: 'btn btn-sm', type: 'button', onClick: () => openSpecPicker((sps) => { addBatchSpecs(sps); relayout(); }, exclude) }, ic('plus'), '添加箱规'),
        B.rows.length ? h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { if (confirm('清空批量列表？')) { B.rows = []; relayout(); } } }, '清空') : null),
      h('div', { class: 'field' }, h('span', { class: 'lbl' }, '流水号'),
        seg([['each', '1 2 · 1 2', '每个货号从头编'], ['cont', '1 2 3 4', '整单连续编']], B.serial || 'each', (v) => { B.serial = v; relayout(); }, '流水号')),
      check('每个货号另起一页', () => B.newPage, (v) => { B.newPage = v; relayout(); }));
    return sec;
  }

  // ---------------- 从 Excel 粘贴导入箱规 ----------------
  const IMPORT_SYN = {
    item: ['货号', '型号', '款号', '产品型号', 'item', 'itemno', 'item no', 'item no.', 'item#', 'art no', 'art.no', 'artno', 'sku', 'model', 'style', 'ref'],
    name: ['品名', '名称', '产品名称', '品名描述', '描述', 'description', 'desc', 'product', 'product name', 'goods', 'name'],
    color: ['颜色', '顏色', 'color', 'colour'],
    qty: ['数量', '装箱数', '每箱数量', '每箱个数', '入数', '装箱量', 'qty', 'qty/ctn', 'pcs/ctn', 'pcs', 'quantity', 'packing'],
    nw: ['净重', '淨重', 'nw', 'n.w', 'n.w.', 'net weight', 'n.w(kg)', 'n.w.(kg)', 'nw(kg)'],
    gw: ['毛重', 'gw', 'g.w', 'g.w.', 'gross weight', 'g.w(kg)', 'g.w.(kg)', 'gw(kg)'],
    l: ['长', '长度', 'l', 'length', '长(cm)'], w: ['宽', '宽度', 'w', 'width', '宽(cm)'], h: ['高', '高度', 'h', 'height', '高(cm)'],
    dims: ['尺寸', '外箱尺寸', '箱规', '纸箱尺寸', '外箱规格', 'meas', 'meas.', 'measurement', 'carton size', 'ctn size', 'size', 'dimension', 'dimensions'],
    ean: ['条码', '条形码', '商品条码', 'ean', 'ean13', 'ean-13', 'barcode', 'upc', 'gtin'],
    itf: ['箱码', '外箱条码', 'itf', 'itf14', 'itf-14', 'gtin-14', 'gtin14', 'carton barcode'],
    ctns: ['箱数', '件数', '总箱数', 'ctns', 'ctn', 'cartons', 'carton', 'total ctns', 'no. of ctns'],
    title: ['显示名称'],
  };
  const normH = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[：:]$/, '');
  function guessField(head) {
    const n = normH(head), n2 = n.replace(/[\s.()（）]/g, '');
    if (!n) return '';
    for (const k in IMPORT_SYN) if (IMPORT_SYN[k].some((x) => x === n || x.replace(/[\s.()（）]/g, '') === n2)) return k;
    for (const k in IMPORT_SYN) if (IMPORT_SYN[k].some((x) => x.length > 1 && /[一-鿿]/.test(x) && n.includes(x))) return k;
    return '';
  }
  // 解析 Excel 复制出来的表格（制表符分隔，单元格里有换行时带引号）；没有制表符时按逗号分
  function parseTable(text) {
    const t = String(text || '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    const sep = t.includes('\t') ? '\t' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
      if (c === '"' && cell === '') { q = true; continue; }
      if (c === sep) { row.push(cell); cell = ''; continue; }
      if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; continue; }
      cell += c;
    }
    row.push(cell); rows.push(row);
    return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
  }
  const IMPORT_OPTS = () => [['', '不导入'], ...M.SPEC_FIELDS.map((f) => [f.k, f.t]), ['dims', '尺寸 长×宽×高'], ['title', '显示名称'], ['extra', '自定义字段（用表头做字段名）']];
  const numOf = (v) => { const m = String(v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? String(+m[0]) : ''; };
  function openImportModal() {
    let rows = [], map = [], hasHead = true, update = true;
    openModal((m) => {
      m.classList.add('modal-wide');
      const ta = h('textarea', { class: 'inp import-ta', rows: 6, placeholder: '在 Excel / WPS 里选中整张表（包括表头那一行）→ 复制 → 在这里粘贴\n\n能认出的表头：货号 / ITEM NO.、品名 / DESCRIPTION、颜色 / COLOR、数量 / PCS/CTN、净重 / N.W.、毛重 / G.W.、尺寸 / MEAS.（或长、宽、高三列）、条码 / EAN、箱码 / ITF-14、箱数 / CTNS', onInput: () => parse() });
      const prev = h('div', { class: 'import-prev' });
      const okBtn = h('button', { class: 'btn btn-primary', type: 'button', disabled: true, onClick: () => doImport() }, '导入');
      const note = h('div');
      const parse = () => {
        rows = parseTable(ta.value);
        const head = rows[0] || [];
        const guessed = head.map(guessField);
        hasHead = guessed.filter(Boolean).length >= 1;
        map = hasHead ? guessed.map((g, i) => g || (head[i] ? 'extra' : '')) : head.map(() => '');
        draw();
      };
      const body = () => (hasHead ? rows.slice(1) : rows);
      const draw = () => {
        prev.innerHTML = ''; note.innerHTML = '';
        if (!rows.length) { okBtn.disabled = true; okBtn.textContent = '导入'; return; }
        const head = rows[0], ncol = Math.max(...rows.map((r) => r.length));
        const tb = h('table', { class: 'import-tbl' });
        const tr0 = h('tr');
        for (let c = 0; c < ncol; c++) {
          const sel = h('select', { class: 'inp inp-sm', onChange: (e) => { map[c] = e.target.value; draw(); } }, IMPORT_OPTS().map(([v, t]) => h('option', { value: v, selected: (map[c] || '') === v }, t)));
          tr0.appendChild(h('th', null, hasHead ? h('div', { class: 'cap', style: 'margin-bottom:4px' }, head[c] || '') : null, sel));
        }
        tb.appendChild(tr0);
        body().slice(0, 6).forEach((r) => { const tr = h('tr'); for (let c = 0; c < ncol; c++) tr.appendChild(h('td', { class: map[c] ? '' : 'is-off' }, r[c] || '')); tb.appendChild(tr); });
        prev.appendChild(tb);
        const n = body().length;
        if (n > 6) prev.appendChild(h('p', { class: 'cap' }, `……一共 ${n} 行`));
        const warns = [];
        if (!map.includes('item') && !map.includes('name')) warns.push('没有“货号”或“品名”这一列：在列上方的下拉框里指定哪一列是货号。');
        const sci = map.findIndex((k, c) => (k === 'ean' || k === 'itf') && body().some((r) => /e\+/i.test(r[c] || '')));
        if (sci >= 0) warns.push('条码列被 Excel 显示成了科学计数法（如 6.9E+12），数字已经丢了。请在 Excel 里把这一列设成“文本”或“数值、0 位小数”后重新复制。');
        if (!hasHead) warns.push('第一行没认出表头，已按数据处理。请在每一列上方选择它是什么。');
        warns.forEach((w) => note.appendChild(h('div', { class: 'note note-warn' }, w)));
        okBtn.disabled = !n || (!map.includes('item') && !map.includes('name'));
        okBtn.textContent = `导入 ${n} 个箱规`;
      };
      const doImport = async () => {
        const head = rows[0], all = Object.values(Store.data.specs), done = [];
        let nNew = 0, nUpd = 0;
        for (const r of body()) {
          const get = (k) => { const c = map.indexOf(k); return c >= 0 ? (r[c] || '').trim() : ''; };
          const item = get('item'), name = get('name');
          if (!item && !name) continue;
          const old = update && item ? all.find((s) => s.item === item && (!map.includes('color') || (s.color || '') === get('color'))) : null;
          const s = old ? M.clone(old) : M.newSpec();
          if (!s.extra) s.extra = [];
          map.forEach((k, c) => {
            const v = (r[c] || '').trim();
            if (!k || v === '') return;
            if (k === 'dims') { const p = v.replace(/,/g, '.').match(/\d+(\.\d+)?/g) || []; if (p.length >= 3) { s.l = String(+p[0]); s.w = String(+p[1]); s.h = String(+p[2]); } }
            else if (k === 'extra') { const key = String(head[c] || '').replace(/[{}\n]/g, '').trim(); if (!key || !hasHead) return; const ex = s.extra.find((x) => x.k === key); if (ex) ex.v = v; else s.extra.push({ k: key, v }); }
            else if (['qty', 'nw', 'gw', 'l', 'w', 'h', 'ctns'].includes(k)) s[k] = numOf(v);
            else if (k === 'ean' || k === 'itf') s[k] = v.replace(/\D/g, '');
            else s[k] = v;
          });
          await Store.put('specs', s); done.push(s);
          if (old) nUpd++; else nNew++;
        }
        closeModal(); renderSpecSelect(); renderAll();
        toast(`已导入：新建 ${nNew} 个，更新 ${nUpd} 个箱规`);
        if (done.length > 1) openModal((m2) => add(m2,
          h('div', { class: 'modal-h' }, h('span', { class: 'title' }, `导入了 ${done.length} 个箱规`)),
          h('p', { class: 'cap' }, '要不要现在就用当前这个唛头，把它们一次全部排版打印？' + (done.some((s) => s.ctns) ? '每个货号印几箱按表里的“箱数”。' : '表里没有“箱数”，每个先按 1 箱，之后可以改。')),
          h('div', { class: 'row', style: 'justify-content:flex-end' },
            h('button', { class: 'btn', type: 'button', onClick: closeModal }, '以后再说'),
            h('button', { class: 'btn btn-primary', type: 'button', onClick: () => { closeModal(); const B = ensureBatch(); B.on = true; B.rows = []; addBatchSpecs(done); checkpoint(); setMode('layout'); } }, '批量排版打印'))));
      };
      add(m,
        h('div', { class: 'modal-h' }, h('span', { class: 'title' }, '从 Excel 粘贴箱规'), null),
        ta, note, prev,
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: update, onChange: (e) => { update = e.target.checked; } }), '货号（和颜色）相同的箱规直接更新，不重复新建'),
        h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'), okBtn));
    });
  }

  // ---------------- 排版与打印 ----------------
  function printCount(value, fallback = 0) {
    const n = parseInt(value, 10);
    return Math.max(0, Number.isFinite(n) ? n : fallback);
  }
  function printMode(doc) {
    if (doc.lay.batch?.on) return 'legacy';
    const mode = doc.lay.printMode;
    if (['cartons', 'labels', 'sets', 'individual', 'legacy'].includes(mode)) return mode;
    const oldSingleCount = doc.boards.length === 1 && printCount(doc.boards[0].qty, 1) !== 1;
    return oldSingleCount || doc.boards.some((b) => b.data) ? 'legacy' : 'sets';
  }
  const ownCopiesDefault = (b, doc = S.doc) => Math.max(1, printCount(boardSpec(b, doc)?.ctns, 1));
  function boardBoxes(doc, b) {
    const saved = doc.lay.boardBoxes?.[b.id];
    if (saved != null) return printCount(saved);
    if (printMode(doc) === 'legacy' && b.data) return printCount(b.copies, ownCopiesDefault(b, doc));
    return printCount(b.qty, 1) === 0 ? 0 : Math.max(1, printCount(doc.lay.total, 1));
  }

  const batchSpec = (row) => row.spec || Store.data.specs[row.specId];
  function batchRows(lay = S.doc.lay) {
    const B = lay.batch;
    if (!B || !B.on) return null;
    const rows = (B.rows || []).map((r) => ({ spec: batchSpec(r), sets: Math.max(0, parseInt(r.sets, 10) || 0) })).filter((r) => r.spec && r.sets > 0);
    return rows.length ? rows : null;
  }
  function cartonPrintOptions(doc, mode) {
    if (doc.lay.batch?.on) return null;
    const saved = doc.lay.cartonPrint;
    const useDefaults = mode === 'cartons' || (mode === 'labels' && !saved && !doc.lay.labelCounts);
    if (!useDefaults && !saved?.on) return null;
    const n = doc.boards.length;
    const perBoard = useDefaults && n <= 2 ? 4 / n : 1;
    return {
      on: saved?.on !== false, count: Math.max(1, printCount(saved?.count, 1)), onePerPage: !!saved?.onePerPage,
      quantities: Object.fromEntries(doc.boards.map((b) => [b.id, printCount(saved?.quantities?.[b.id], perBoard)])),
    };
  }
  function cartonSetup(source) {
    const { carton, mode, groups, counts } = source;
    if (carton) return carton;
    const previousSet = (mode === 'sets' || mode === 'legacy') && groups.length === 1 && !groups[0].faces.some(({ b }) => b.data) ? groups[0] : null;
    const quantities = Object.fromEntries(counts);
    if (previousSet) {
      for (const id of counts.keys()) quantities[id] /= previousSet.count;
    }
    return { on: false, count: previousSet?.count ?? 1, quantities };
  }
  function previewBoxCount(doc) {
    return cartonPrintOptions(doc, printMode(doc))?.count ?? Math.max(1, printCount(doc.lay.total, 1));
  }
  function editCartonPrint(source) {
    const { lay } = source;
    if (lay.printMode !== 'cartons') {
      lay.cartonPrint = source.carton && !lay.cartonPrint ? { on: true, count: 1 } : cartonSetup(source);
      lay.printMode = 'cartons';
    }
    return (lay.cartonPrint ||= {});
  }
  function printSource(doc = S.doc, project = files.get(doc.id)?.project) {
    const lay = doc.lay, oldMode = printMode(doc), carton = cartonPrintOptions(doc, oldMode);
    const mode = carton ? 'cartons' : oldMode;
    const contexts = doc.boards.map((b, i) => dataCtx(i, doc));
    const all = doc.boards.map((b, i) => ({ b, i, qty: printCount(b.qty, 1) }));
    const shared = all.filter((face) => {
      if (mode !== 'legacy') return face.qty > 0;
      if (face.b.data) return false;
      if (all.length === 1) face.qty = 1;
      return face.qty > 0;
    });
    const boxCount = Math.max(1, printCount(lay.total, 1));
    const groups = [];
    const group = (faces, count, extra) => {
      if (faces.length && count > 0) groups.push({ faces, count, start: 0, total: count, ...extra });
    };

    if (mode === 'cartons') {
      const faces = all.map((face) => ({ ...face, qty: carton.quantities[face.b.id] })).filter((face) => face.qty > 0);
      group(faces, carton.count, carton.on ? {
        cartonSize: faces.reduce((n, face) => n + face.qty, 0), onePerPage: carton.onePerPage,
      } : null);
    } else if (mode === 'labels') {
      all.forEach((face) => group([{ ...face, qty: 1 }], printCount(lay.labelCounts?.[face.b.id], 1)));
    } else if (mode === 'individual') {
      all.forEach((face) => group([{ ...face, qty: 1 }], boardBoxes(doc, face.b)));
    } else if (mode === 'sets') {
      group(shared, boxCount);
    } else {
      const batches = batchRows(lay);
      if (batches) {
        const continuous = lay.batch.serial === 'cont', total = batches.reduce((n, row) => n + row.sets, 0);
        let start = 0;
        batches.forEach((row) => {
          group(shared, row.sets, { start: continuous ? start : 0, total: continuous ? total : row.sets, spec: row.spec, newPage: lay.batch.newPage });
          start += row.sets;
        });
      } else group(shared, boxCount);
      all.filter(({b}) => b.data).forEach((face) => group([{ ...face, qty: 1 }], printCount(face.b.copies, ownCopiesDefault(face.b, doc)), { newPage: lay.batch?.newPage }));
    }
    const counts = new Map(doc.boards.map((b) => [b.id, 0]));
    groups.forEach((g) => g.faces.forEach(({ b, qty }) => counts.set(b.id, counts.get(b.id) + g.count * qty)));
    const total = [...counts.values()].reduce((n, count) => n + count, 0);
    const printable = doc.boards.reduce((n, board) => n + (boardHasContent(board) ? counts.get(board.id) : 0), 0);
    return { doc, lay, mode, carton, contexts, groups, counts, total, printable, projectKey: project?.key, documentId: project?.documentId || doc.id };
  }
  function itemCtx(source, bi, group) {
    const ctx = source.contexts[bi];
    return group.spec === undefined ? ctx : { ...ctx, spec: group.spec };
  }
  function printPaperSize(lay) {
    const w = +lay.pw || 210, h = +lay.ph || 297;
    return (lay.orient === 'landscape') === (w >= h) ? [w, h] : [h, w];
  }
  function computeLayout(base = printSource(), additions = []) {
    const sources = [base, ...additions], L = base.lay;
    const boards = [...new Set(sources.flatMap((source) => source.groups.flatMap((g) => g.faces.map(({b}) => b))))];
    const multi = boards.length > 1 || base.doc.boards.length > 1;
    const [pw, ph] = printPaperSize(L);
    if (!boards.length) return { err: '至少为一张唛头填写打印数量。', sources, pw, ph, per: 0, pages: 0, total: 0, paperLabel: '', cells: [], items: [], bw: 0, bh: 0, scale: 0, multi };
    // 几面大小不一样时，格子按最大的那面算，所有面用同一个缩放比例（保持真实比例），各自在格子里居中
    const mk = { w: Math.max(...boards.map((b) => b.mark.w)), h: Math.max(...boards.map((b) => b.mark.h)) };
    const mg = L.margin, gx = +L.gap.x || 0, gy = +L.gap.y || 0;
    const avW = pw - mg.l - mg.r, avH = ph - mg.t - mg.b;
    const items = [], total = sources.reduce((n, source) => n + source.total, 0);
    const paperLabel = `${(PAPERS.find((p) => p.id === L.paper) || {}).t || '自定义'} ${M.r1(pw)}×${M.r1(ph)} ${L.orient === 'landscape' ? '横向' : '竖向'}`;
    let cols, rows, scale, rot = false, cw, ch, overflow = false;
    if (L.mode === 'auto') {
      scale = (+L.scale || 100) / 100;
      const fit = (w, hh) => ({ c: Math.floor((avW + gx) / (w * scale + gx) + 1e-6), r: Math.floor((avH + gy) / (hh * scale + gy) + 1e-6) });
      let a = fit(mk.w, mk.h);
      if (L.autoRotate) { const b = fit(mk.h, mk.w); if (b.c * b.r > a.c * a.r) { a = b; rot = true; } }
      cols = a.c; rows = a.r;
      cw = (rot ? mk.h : mk.w) * scale; ch = (rot ? mk.w : mk.h) * scale;
    } else {
      cols = Math.max(1, parseInt(L.cols, 10) || 1); rows = Math.max(1, parseInt(L.rows, 10) || 1);
      cw = (avW - (cols - 1) * gx) / cols; ch = (avH - (rows - 1) * gy) / rows;
      if (L.fit) {
        const s0 = Math.min(cw / mk.w, ch / mk.h), s1 = Math.min(cw / mk.h, ch / mk.w);
        rot = L.autoRotate && s1 > s0 * 1.02; scale = rot ? s1 : s0;
      } else {
        scale = (+L.scale || 100) / 100;
        const fits0 = mk.w * scale <= cw + 0.01 && mk.h * scale <= ch + 0.01, fits1 = mk.h * scale <= cw + 0.01 && mk.w * scale <= ch + 0.01;
        rot = L.autoRotate && !fits0 && fits1; overflow = !(fits0 || fits1);
      }
    }
    const per = Math.max(0, cols * rows);
    if (!per || avW <= 0 || avH <= 0 || cw <= 0 || ch <= 0 || (L.mode === 'grid' && L.fit && !(scale > 0))) return { err: '唛头放不进这张纸：请调整尺寸、行列、缩放比例或页边距。', sources, pw, ph, per: 0, pages: 0, total, items, paperLabel, cells: [], bw: 0, bh: 0, scale: 0, multi };
    const tooLarge = sources.flatMap((source) => source.groups).find((g) => g.cartonSize > per);
    if (tooLarge) {
      const err = `每箱需要 ${tooLarge.cartonSize} 张，每页只有 ${per} 格。请调整纸张、行列或每箱张数。`;
      return { err, sources, pw, ph, per, pages: 0, total, items, paperLabel, cells: [], bw: 0, bh: 0, scale, rot, multi };
    }
    // 同一箱的各张唛头共享编号，整套放入当前页或下一页。
    let startFresh = false;
    const nextPage = () => { while (items.length % per) items.push(null); };
    sources.forEach((source) => {
      source.groups.forEach((g, groupIndex) => {
        if (groupIndex && g.newPage) nextPage();
        const faces = g.faces.map(({i, qty}) => ({ bi: i, qty, ctx: itemCtx(source, i, g) }));
        for (let j = 0; j < g.count; j++) {
          if (startFresh || g.onePerPage || g.cartonSize > per - items.length % per) nextPage();
          faces.forEach(({bi, qty, ctx}) => {
            for (let q = 0; q < qty; q++) items.push({ source, bi, groupIndex, ctx, set: g.start + j, tot: g.total });
          });
          startFresh = g.onePerPage;
        }
      });
    });
    const bw = (rot ? mk.h : mk.w) * scale, bh = (rot ? mk.w : mk.h) * scale;
    // 唛头之间只留设置的间距：格子就是唛头本身的大小，多出来的空白放到外圈
    cw = bw; ch = bh;
    const blockW = cols * cw + (cols - 1) * gx, blockH = rows * ch + (rows - 1) * gy;
    if (L.mode === 'grid' && !L.fit) overflow = blockW > avW + 0.01 || blockH > avH + 0.01;
    const ox = mg.l + (L.center ? (avW - blockW) / 2 : 0), oy = mg.t + (L.center ? (avH - blockH) / 2 : 0);
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = ox + c * (cw + gx), y = oy + r * (ch + gy);
      cells.push({ x, y, w: cw, h: ch, bx: x + (cw - bw) / 2, by: y + (ch - bh) / 2 });
    }
    const pages = Math.ceil(items.length / per);
    return { pw, ph, cols, rows, per, pages, total, items, sources, multi, scale, rot, bw, bh, cells, overflow, paperLabel, lastFree: pages * per - items.length, margin: mg };
  }
  function printSummary(plan, showPaper = true) {
    if (plan.err) return plan.err;
    const printable = plan.sources.reduce((n, source) => n + source.printable, 0);
    if (!printable) return '没有可打印的唛头内容';
    const paper = plan.pw === 297 && plan.ph === 210 && plan.cols === 2 && plan.rows === 2
      ? 'A4 横向四等分' : `${plan.paperLabel} · 每页 ${plan.per} 格`;
    const count = printable === plan.total ? `共 ${printable} 张唛头` : `${printable} 张有内容 · ${plan.total - printable} 个空白唛头位`;
    return `${count} · ${showPaper ? paper + ' · ' : ''}共 ${plan.pages} 页${plan.lastFree ? ` · 末页还空 ${plan.lastFree} 格` : ''}`;
  }

  function showPrintGuide(part) {
    const sheets = $('#sheets');
    if (part) sheets.dataset.measureGuide = part;
    else delete sheets.dataset.measureGuide;
  }
  function printGuides(page, plan) {
    const { pw, ph, margin: m, cells, bw, bh, cols, rows } = plan;
    const band = (part, x, y, width, height) => {
      page.appendChild(h('div', { class: 'sheet-guide', 'data-guide-part': part, 'aria-hidden': 'true',
        style: `left:${x * PXMM}px;top:${y * PXMM}px;width:${Math.max(.5, width) * PXMM}px;height:${Math.max(.5, height) * PXMM}px` }));
    };
    band('top', 0, 0, pw, m.t);
    band('bottom', 0, ph - Math.max(.5, m.b), pw, m.b);
    band('left', 0, 0, m.l, ph);
    band('right', pw - Math.max(.5, m.r), 0, m.r, ph);
    const first = cells[0], last = cells.at(-1);
    if (cols > 1) band('gap-x', first.x + bw, first.y, cells[1].x - first.x - bw, last.y - first.y + bh);
    if (rows > 1) band('gap-y', first.x, first.y + bh, last.x - first.x + bw, cells[cols].y - first.y - bh);
  }

  function buildPage(plan, p, unitPx) {
    const u = unitPx ? 'px' : 'mm', k = unitPx ? PXMM : 1;
    const page = h('div', { class: unitPx ? 'sheet' : 'print-page', style: `width:${plan.pw * k}${u};height:${plan.ph * k}${u};position:relative;overflow:hidden;background:#fff` });
    const L = plan.sources[0].lay;
    if (unitPx) {
      const m = plan.margin;
      page.appendChild(h('div', { class: 'margin-shade', style: `border-style:solid;border-color:rgba(120,124,135,.16);border-width:${m.t * k}px ${m.r * k}px ${m.b * k}px ${m.l * k}px` }));
    }
    plan.cells.forEach((c, i) => {
      const it = plan.items[p * plan.per + i];
      if (!it) return;
      const bd = it.source.doc.boards[it.bi], mk = bd.mark;
      const s = plan.scale;
      // 这一面实际印出来的大小，在格子里居中
      const iw = (plan.rot ? mk.h : mk.w) * s, ih = (plan.rot ? mk.w : mk.h) * s;
      const bx = c.x + (c.w - iw) / 2, by = c.y + (c.h - ih) / 2;
      const tx = plan.rot ? bx + mk.h * s : bx, ty = by;
      const holder = h('div', { style: `position:absolute;left:0;top:0;width:${mk.w * k}${u};height:${mk.h * k}${u};transform-origin:0 0;transform:translate(${tx * k}${u},${ty * k}${u}) ${plan.rot ? 'rotate(90deg)' : ''} scale(${s});overflow:hidden` });
      const serial = M.serial(it.source.lay, it.set);
      const ctx = { ...it.ctx, k, u, sn: serial, total: it.tot, editor: false };
      M.renderMark({ mark: mk, els: bd.els }, ctx, holder);
      holder.dataset.printSource = it.source.doc.id;
      holder.dataset.bi = it.bi;
      holder.dataset.who = (plan.sources.length > 1 ? `「${fileName(it.source.doc)}」` : '') + (ctx.spec ? `【${specName(ctx.spec)}】` : '') + (plan.multi ? bd.name + '：' : '');
      page.appendChild(holder);
      if (unitPx && (plan.multi || it.source.groups.length > 1)) page.appendChild(h('div', { class: 'sheet-tag', style: `left:${bx * k}px;top:${by * k}px` }, [ctx.spec ? specName(ctx.spec) : '', plan.multi ? bd.name : ''].filter(Boolean).join(' · ') + ` #${serial}`));
      // 裁切线
      const lw = 0.15 * k;
      if (L.cut === 'dashed') page.appendChild(h('div', { style: `position:absolute;left:${bx * k}${u};top:${by * k}${u};width:${iw * k}${u};height:${ih * k}${u};outline:${lw}${u} dashed #999;pointer-events:none` }));
      else if (L.cut === 'corner') {
        const len = 3 * k, off = 1 * k;
        const X1 = bx * k, Y1 = by * k, X2 = (bx + iw) * k, Y2 = (by + ih) * k;
        const ln = (x, y, w, hh) => page.appendChild(h('div', { style: `position:absolute;left:${x}${u};top:${y}${u};width:0;height:${hh}${u};border-left:${w}${u} solid #000;box-sizing:content-box` }));
        [[X1, Y1, -1, -1], [X2, Y1, 1, -1], [X1, Y2, -1, 1], [X2, Y2, 1, 1]].forEach(([x, y, sx, sy]) => {
          ln(sx < 0 ? x - off - len : x + off, y - lw / 2, len, lw);
          ln(x - lw / 2, sy < 0 ? y - off - len : y + off, lw, len);
        });
      }
    });
    if (unitPx) printGuides(page, plan);
    return page;
  }
  const MAX_PREVIEW = 24;
  function renderSheets(plan, refreshPanel = true) {
    const box = $('#sheets'); box.innerHTML = '';
    if (S.home || S.mode !== 'layout') return;
    plan ||= computeLayout();
    if (plan.err) { S.domIssues = []; S.domIssuesSig = ''; box.appendChild(h('div', { class: 'note note-bad' }, plan.err)); return; }
    const n = Math.min(plan.pages, MAX_PREVIEW), z = S.sheetZoom;
    for (let p = 0; p < n; p++) {
      const pg = buildPage(plan, p, true);
      pg.style.transform = `scale(${z})`;
      const its = plan.items.slice(p * plan.per, (p + 1) * plan.per).filter(Boolean);
      const first = its[0].set, last = its[its.length - 1].set;
      const spN = [...new Set(its.filter((x) => x.ctx.spec).map((x) => specName(x.ctx.spec)))];
      const sameNumbering = its[0].groupIndex === its.at(-1).groupIndex;
      box.appendChild(h('div', { class: 'sheet-wrap' },
        h('div', { class: 'sheet-lbl' }, `第 ${p + 1} / ${plan.pages} 页${spN.length ? ' · ' + spN.join('、') : ''}${sameNumbering ? ' · 流水号 ' + (first === last ? M.serial(S.doc.lay, first) : M.serial(S.doc.lay, first) + ' – ' + M.serial(S.doc.lay, last)) : ''}`),
        h('div', { style: `width:${plan.pw * PXMM * z}px;height:${plan.ph * PXMM * z}px;overflow:hidden` }, pg)));
    }
    if (plan.pages > n) box.appendChild(h('p', { class: 'cap' }, `预览只显示前 ${n} 页，打印时会输出全部 ${plan.pages} 页。`));
    M.fitTexts(box);
    const iss = measurePrintIssues(box, plan);
    const sig = JSON.stringify(iss);
    if (sig !== S.domIssuesSig) { S.domIssues = iss; S.domIssuesSig = sig; if (refreshPanel && S.mode === 'layout') renderRight(); }
  }
  function measurePrintIssues(box, plan) {
    // 按每个箱规的真实内容量一遍：文字有没有超出唛头、有没有压到条码 / 图片 / 别的文字
    const iss = [], keys = new Set();
    const sources = new Map(plan.sources.map((s) => [s.doc.id, s.doc]));
    const measure = document.createElement('canvas').getContext('2d');
    const metrics = new Map();
    function rectsOf(node, el) {
      if (el.type !== 'text' || !node._inner) return [node.getBoundingClientRect()];
      const range = document.createRange();
      const walker = document.createTreeWalker(node._inner, NodeFilter.SHOW_TEXT);
      const boxes = [];
      for (let run; (run = walker.nextNode());) {
        if (!run.textContent.trim()) continue;
        range.selectNodeContents(run);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
        if (!measure || el.rot || el.vertical) { boxes.push(...rects); continue; }
        const css = getComputedStyle(run.parentElement);
        const font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
        const key = font + '\n' + run.textContent;
        if (!metrics.has(key)) { measure.font = font; metrics.set(key, measure.measureText(run.textContent)); }
        const tm = metrics.get(key), fontHeight = tm.fontBoundingBoxAscent + tm.fontBoundingBoxDescent;
        if (!fontHeight) { boxes.push(...rects); continue; }
        // Range 含字体留白。扣掉它，避免把模板两行之间正常的间距当成重叠。
        for (const r of rects) {
          const scale = r.height / fontHeight;
          const baseline = r.top + tm.fontBoundingBoxAscent * scale;
          boxes.push({ left: r.left, right: r.right, top: baseline - tm.actualBoundingBoxAscent * scale, bottom: baseline + tm.actualBoundingBoxDescent * scale });
        }
      }
      return boxes;
    }
    const uni = (rs) => rs.reduce((u, r) => ({ left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom), width: 1 }), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity, width: 0 });
    box.querySelectorAll('[data-print-source]').forEach((hd) => {
      const hr = hd.getBoundingClientRect(); if (!hr.width) return;
      const bi = +hd.dataset.bi, els = sources.get(hd.dataset.printSource).boards[bi].els;
      const rs = [...hd.querySelectorAll('.mk-el')].flatMap((node) => {
        const el = els.find((e) => e.id === node.dataset.id);
        if (!el || el.hidden) return [];
        const rl = rectsOf(node, el);
        return rl.length ? [{ el, rl, r: uni(rl) }] : [];
      });
      const add1 = (msg, id) => { if (keys.has(msg)) return; keys.add(msg); iss.push({ lv: 'bad', msg, bi, id }); };
      rs.forEach((a) => {
        if (a.el.type !== 'text') return;
        if (a.r.left < hr.left - 0.5 || a.r.right > hr.right + 0.5 || a.r.top < hr.top - 0.5 || a.r.bottom > hr.bottom + 0.5) add1(`${hd.dataset.who}${elName(a.el)} 太长，超出了唛头，勾“自动压窄”或把字改小`, a.el.id);
        rs.forEach((b) => {
          if (a === b || !['text', 'barcode', 'qr', 'image'].includes(b.el.type) || (b.el.type === 'text' && b.el.id < a.el.id)) return;
          const hit = a.rl.some((p) => b.rl.some((q) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1));
          if (hit) add1(`${hd.dataset.who}${elName(a.el)} 压到了${b.el.type === 'text' ? elName(b.el) : KIND[b.el.type]}`, a.el.id);
        });
      });
    });
    return iss;
  }

  // 可以收起的区块：开合状态记在 S.folds，面板重画后保持
  function fold(title, key, autoOpen, ...kids) {
    S.folds = S.folds || {};
    const open = S.folds[key] != null ? S.folds[key] : !!autoOpen;
    return h('details', { class: 'fold', open, onToggle: (e) => { S.folds[key] = e.target.open; } }, h('summary', null, h('span', { class: 'title' }, title)), h('div', { class: 'fold-body' }, kids));
  }
  const PRINT_NUMBER_DRAG = { stepOnly: true, onStart: () => { clearTimeout(cpT); checkpoint(); }, onFinish: checkpoint };
  function printQuantity(label, unit, get, set, refresh, min = 0) {
    const commit = (value) => {
      if (value === get()) return;
      set(value);
      refresh();
    };
    const input = h('input', { class: 'inp inp-sm print-qty-input', type: 'number', min, step: 1, inputmode: 'numeric', 'aria-label': label, value: get(),
      onInput: () => { if (Number.isSafeInteger(input.valueAsNumber) && input.valueAsNumber >= min) commit(input.valueAsNumber); },
      onBlur: () => { input.value = get(); } });
    const apply = (value) => {
      commit(Math.max(min, value));
      input.value = get();
    };
    return h('div', { class: 'print-qty' }, h('div', { class: 'print-board-count' },
      h('button', { class: 'btn btn-icon btn-sm', type: 'button', 'aria-label': `减少${label}`, onClick: () => apply(get() - 1) }, '−'),
      input,
      h('button', { class: 'btn btn-icon btn-sm', type: 'button', 'aria-label': `增加${label}`, onClick: () => apply(get() + 1) }, '+')),
      h('span', { class: 'cap' }, unit));
  }
  function printNumber(label, get, set, { min = 0, max = Infinity, step = 1, pre, icon, guide, compact = false } = {}) {
    const input = h('input', { class: 'inp inp-sm', type: 'number', min: Number.isFinite(min) ? min : null, max: Number.isFinite(max) ? max : null, step, 'aria-label': label, value: get(),
      onInput: () => {
        const value = input.valueAsNumber;
        if (Number.isFinite(value) && value >= min && value <= max) set(value);
      },
      onBlur: () => { input.value = get(); } });
    const field = pre || icon ? numberWithGrip(input, get, (v) => { set(v); input.value = get(); }, { ...PRINT_NUMBER_DRAG, min, max, step, pre, icon }) : input;
    if (field !== input) field.querySelector('.pre').title = TXT(`${label} · 向左减小，向右增大`);
    if (guide) {
      field.dataset.measureGuide = guide;
      const show = () => showPrintGuide(guide);
      const restore = () => showPrintGuide(document.activeElement?.closest('[data-measure-guide]')?.dataset.measureGuide);
      field.addEventListener('pointerenter', show);
      field.addEventListener('pointerleave', restore);
      input.addEventListener('focus', show);
      input.addEventListener('blur', () => showPrintGuide(field.matches(':hover') ? guide : null));
    }
    return h('label', { class: 'field print-number' }, compact ? null : h('span', { class: 'lbl' }, label), field);
  }
  function printReadout(label, prefix) {
    return h('output', { class: 'print-readout', 'aria-label': label },
      h('span', { class: 'print-readout-prefix', 'aria-hidden': 'true' }, prefix),
      h('span', { class: 'print-readout-value' }));
  }
  function printPaperControls(getLayout, onChange, id) {
    const getSize = () => printPaperSize(getLayout()).map(M.r2);
    const apply = (change, continuous = false) => { onChange(change, continuous); sync(); };
    const presets = h('div', { class: 'chips print-paper-presets', role: 'group', 'aria-label': '纸张规格' }, PAPERS.map((paper) => h('button', {
      class: 'chip', type: 'button', 'data-paper': paper.id,
      onClick: () => apply(paper.id === 'custom' ? { paper: paper.id } : { paper: paper.id, pw: paper.w, ph: paper.h }),
    }, paper.t)));
    const orientations = [['landscape', '横向', '横向', 'pgLand'], ['portrait', '竖向', '竖向', 'pgPort']];
    const direction = seg(orientations, getLayout().orient, (orient) => apply({ orient }), '纸张方向');
    const dimensions = [['纸宽 mm', 'W'], ['纸高 mm', 'H']];
    const fixed = h('div', { class: 'grid2' }, dimensions.map(([label, prefix]) => printReadout(label, prefix)));
    const custom = h('div', { class: 'grid2' }, dimensions.map(([label, pre], axis) => printNumber(label, () => getSize()[axis], (value) => {
      const size = getSize();
      size[axis] = M.r2(value);
      const [pw, ph] = size;
      const orient = pw === ph ? getLayout().orient : pw > ph ? 'landscape' : 'portrait';
      apply({ pw, ph, orient, paper: 'custom' }, true);
    }, { min: 20, step: 0.1, pre, compact: true })));
    const readouts = fixed.querySelectorAll('.print-readout-value'), inputs = custom.querySelectorAll('input');
    function sync() {
      const layout = getLayout();
      const size = getSize();
      fixed.hidden = layout.paper === 'custom';
      custom.hidden = !fixed.hidden;
      [...presets.children].forEach((button) => {
        const selected = button.dataset.paper === layout.paper;
        button.classList.toggle('chip-on', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      [...direction.children].forEach((button, index) => {
        const selected = orientations[index][0] === layout.orient;
        button.classList.toggle('on', selected);
        button.setAttribute('aria-checked', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      size.forEach((value, index) => {
        readouts[index].textContent = value;
        if (document.activeElement !== inputs[index]) inputs[index].value = value;
      });
    }
    sync();
    return h('section', { id, class: 'sec print-settings-section print-paper-controls', tabindex: id ? -1 : null, 'aria-label': '纸张' },
      h('div', { class: 'sec-h' }, h('span', { class: 'title' }, '纸张'), h('span', { class: 'cap' }, 'mm')),
      presets, direction, fixed, custom);
  }
  function printBoardRows(doc) {
    return h('div', { class: 'list print-board-list' }, doc.boards.map((b, i) => {
      const spec = b.data ? boardSpec(b, doc) : null;
      const specLabel = b.data ? `箱规：${spec ? specName(spec) : '不套用'}` : '箱规：跟随整份文件';
      const editSize = () => {
        S.sel = [];
        setMode('design'); switchBoard(i);
        $('#right-body .mark-size input')?.focus();
      };
      return h('div', { class: 'board-row' },
        h('div', { class: 'sec-h' }, h('strong', null, b.name),
          h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: editSize }, '编辑尺寸')),
        h('dl', { class: 'print-board-sizes' },
          h('dt', null, '设计'), h('dd', null, `${M.r2(b.mark.w)} × ${M.r2(b.mark.h)} mm`),
          h('dt', null, '出纸'), h('dd', { class: 'print-board-output', 'data-print-board': i })),
        h('div', { class: 'print-board-options' }, h('button', {
          class: 'btn btn-sm btn-ghost board-spec' + (b.data ? ' on' : ''), type: 'button', 'aria-haspopup': 'menu',
          onClick: (e) => boardSpecMenu(e.currentTarget, b),
        }, h('span', { class: 'board-spec-label' }, specLabel), ic('down'))));
    }));
  }
  function renderLayoutPanel(body) {
    showPrintGuide(null);
    const doc = S.doc, L = doc.lay;
    let plan = computeLayout();
    const batchActive = !!L.batch?.on;
    const single = doc.boards.length === 1;
    const summary = h('p', { class: 'print-order-summary', role: 'status' });
    const checkHost = h('div', { class: 'print-check-host' });
    const paginationMode = h('span', { class: 'cap print-pagination-mode' });
    const paginationNotice = h('button', { class: 'print-pagination-notice', type: 'button', onClick: () => {
      S.folds.singleCartonRules = pagination.open = true;
      pagination.querySelector('summary').focus();
    } });
    const overflow = h('div', { class: 'note note-warn' }, '唛头超出了页边距。可调整行列、间距或打印比例。');
    const preview = h('button', { class: 'btn btn-primary', type: 'button', onClick: doPrint }, '查看打印预览');
    const actions = $('#print-actions');
    actions.hidden = false;
    $('#layout-jump').hidden = false;
    $('#layout-jump [data-print-section="print-quantity"]').hidden = batchActive;
    actions.replaceChildren(preview);
    const relayout = (refit = false) => {
      const next = computeLayout();
      if (refit) fitSheetZoom(next);
      renderSheets(next, false); renderStatus(); renderRight(); checkpoint();
    };
    const paper = printPaperControls(() => L, (change, continuous) => {
      Object.assign(L, change);
      refresh(true, !continuous);
    }, 'print-paper');
    const fitting = L.mode === 'grid' && L.fit;
    const carryScale = () => { if (fitting && plan.scale > 0) L.scale = plan.scale * 100; };
    const scaleOptions = L.mode === 'grid' ? seg([['fit', '适配格子'], ['fixed', '固定比例']], fitting ? 'fit' : 'fixed', (v) => {
      if ((v === 'fit') === fitting) return;
      carryScale();
      L.fit = v === 'fit';
      relayout();
    }, '打印尺寸') : null;
    const fitScale = printReadout('适配比例', ic('scale'));
    const scaleField = fitting ? fitScale : printNumber('打印比例 %', () => M.r1(+L.scale || 100), (v) => { L.fit = false; L.scale = v; refresh(); }, { min: 5, step: 0.1, icon: 'scale', compact: true });
    const original = h('button', { class: 'btn btn-sm', type: 'button', 'aria-label': '100% 原尺寸', 'data-tip': '100% 原尺寸', onClick: () => {
      L.fit = false; L.scale = 100; relayout();
    } }, '100%');
    const setNumber = (obj, key, label, opt = {}) => printNumber(label, () => obj[key], (value) => {
      obj[key] = opt.round ? Math.round(value) : value;
      refresh();
    }, opt);
    function updateLabels() {
      summary.textContent = printSummary(plan, false);
      summary.classList.toggle('is-error', !!plan.err);
      preview.disabled = !!plan.err;
      overflow.hidden = !plan.overflow;
      fitScale.querySelector('.print-readout-value').textContent = plan.scale > 0 ? `${M.r1(plan.scale * 100)}%` : '—';
      original.setAttribute('aria-pressed', String(!fitting && +L.scale === 100));
      body.querySelectorAll('.print-board-output').forEach((node) => {
        const board = doc.boards[+node.dataset.printBoard];
        if (!plan.sources[0].counts.get(board.id)) { node.textContent = '本次不打印'; return; }
        if (plan.err) { node.textContent = '—'; return; }
        const { w, h } = board.mark;
        node.textContent = `${M.r2((plan.rot ? h : w) * plan.scale)} × ${M.r2((plan.rot ? w : h) * plan.scale)} mm`;
      });
      if (pagination) {
        const settings = cartons(), group = plan.sources[0].groups[0];
        const policy = settings.on ? (settings.onePerPage ? '每箱单独一页' : '同箱同页') : '允许跨页';
        paginationMode.textContent = policy;
        let note = '';
        const qty = group?.cartonSize;
        if (qty && plan.per) {
          if (qty > plan.per) note = `每箱 ${qty} 张放不进 ${plan.per} 格，可在分页规则中允许跨页。`;
          else {
            const cartonsPerPage = group.onePerPage ? 1 : Math.floor(plan.per / qty);
            const free = plan.per - cartonsPerPage * qty;
            if (settings.count > cartonsPerPage && free > 0) note = `按「${policy}」排版，末页之前每页留 ${free} 格。`;
          }
        }
        paginationNotice.textContent = note;
        paginationNotice.hidden = !note;
        paginationNotice.classList.toggle('is-error', !!qty && !!plan.per && qty > plan.per);
      }
      checkHost.replaceChildren(preflightSection(plan));
    }
    function refresh(refit = false, immediate = false) {
      plan = computeLayout();
      if (refit) fitSheetZoom(plan);
      renderSheets(plan, false); renderToolbar(); renderStatus(); updateLabels();
      if (immediate) checkpoint();
      else if (!document.body.classList.contains('scrubbing')) checkpointSoon();
    }
    const cartons = () => cartonSetup(plan.sources[0]);
    const editCartons = () => editCartonPrint(plan.sources[0]);
    const rules = batchActive ? null : h('div', { class: 'row wrap print-carton-options' },
      check('同箱同页', () => cartons().on, (v) => { editCartons().on = v; relayout(); }),
      cartons().on ? check('每箱单独一页', () => cartons().onePerPage, (v) => { editCartons().onePerPage = v; relayout(); }) : null);
    const pagination = single && rules ? fold('分页规则', 'singleCartonRules', false, rules) : null;
    if (pagination) pagination.querySelector('summary').append(paginationMode);
    const cartonSettings = batchActive ? null : h('section', { id: 'print-quantity', class: 'print-carton-settings', tabindex: -1, 'aria-label': '每箱张数与箱数' },
      h('span', { class: 'title' }, '每箱贴几张'),
      doc.boards.map((b) => h('div', { class: 'print-carton-count' },
        h('span', { class: 'lbl' }, b.name),
        printQuantity(b.name + '每箱张数', '张', () => cartons().quantities[b.id], (v) => {
          (editCartons().quantities ||= {})[b.id] = v;
        }, refresh))),
      h('div', { class: 'print-carton-count print-carton-total' },
        h('span', { class: 'lbl' }, '箱数'),
        printQuantity('箱数', '箱', () => cartons().count, (v) => { editCartons().count = v; }, refresh, 1)),
      pagination || rules, pagination ? paginationNotice : null);
    const boardSection = h('section', { class: 'sec print-settings-section' },
      h('span', { class: 'title' }, '出纸尺寸'), printBoardRows(doc));
    const toggleBatch = (on) => {
      const B = ensureBatch();
      if (on) {
        if (!B.rows.length && S.specId && Store.data.specs[S.specId]) addBatchSpecs([Store.data.specs[S.specId]]);
      } else if (!L.printMode || L.printMode === 'legacy') {
        if (!L.labelCounts) L.labelCounts = Object.fromEntries(printSource().counts);
        L.printMode = 'labels';
      }
      B.on = on;
      relayout();
    };
    const historyHost = h('div', { class: 'last-print', hidden: true, onPrintRecorded: refreshPrintHistory });
    function refreshPrintHistory() {
      const history = lastPrint();
      historyHost.hidden = !history;
      historyHost.replaceChildren();
      if (!history) return;
      add(historyHost,
        h('span', { class: 'cap' }, `上次打印 ${fmtTime(history.at)} · 流水号 ${history.from}–${history.to}`),
        h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: openPrintLog }, '全部打印记录'),
        +L.start !== history.next ? h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { L.start = history.next; relayout(); } }, `接着印：从 ${String(history.next).padStart(+L.pad || 1, '0')} 开始`) : null);
    }
    refreshPrintHistory();
    add(body,
      h('div', { class: 'print-summary-card' }, summary),
      cartonSettings,
      checkHost,
      boardSection,
      paper,
      h('section', { id: 'print-scale', class: 'sec print-settings-section', tabindex: -1, 'aria-label': '排列与缩放' },
        h('span', { class: 'title' }, '排列与缩放'),
        seg([['grid', '指定行列'], ['auto', '按尺寸排满']], L.mode, (v) => { if (v !== L.mode) { carryScale(); L.mode = v; relayout(); } }, '排列方式'),
        L.mode === 'grid' ? h('div', { class: 'grid2' },
          setNumber(L, 'cols', '每行张数', { min: 1, round: true }),
          setNumber(L, 'rows', '每页行数', { min: 1, round: true })) : null,
        scaleOptions,
        h('div', { class: 'print-scale-line' }, scaleField, fitting ? null : h('span', { class: 'cap' }, '%'), original),
        check('自动转 90°', () => L.autoRotate, (v) => { L.autoRotate = v; relayout(); }),
        overflow, L.mode === 'grid' ? renderGridPresets(L, relayout) : null),
      h('section', { id: 'print-margins', class: 'sec print-settings-section', tabindex: -1, 'aria-label': '页边距与间距' },
        h('div', { class: 'sec-h' }, h('span', { class: 'title' }, '页边距与间距'), h('span', { class: 'cap' }, 'mm')),
        h('div', { class: 'grid4 print-margin-grid' },
          setNumber(L.margin, 't', '上页边距 mm', { step: 0.1, icon: 'marginTop', guide: 'top', compact: true }),
          setNumber(L.margin, 'r', '右页边距 mm', { step: 0.1, icon: 'marginRight', guide: 'right', compact: true }),
          setNumber(L.margin, 'b', '下页边距 mm', { step: 0.1, icon: 'marginBottom', guide: 'bottom', compact: true }),
          setNumber(L.margin, 'l', '左页边距 mm', { step: 0.1, icon: 'marginLeft', guide: 'left', compact: true })),
        h('div', { class: 'grid2' },
          setNumber(L.gap, 'x', '左右间距 mm', { step: 0.1, icon: 'printGapX', guide: 'gap-x', compact: true }),
          setNumber(L.gap, 'y', '上下间距 mm', { step: 0.1, icon: 'printGapY', guide: 'gap-y', compact: true })),
        h('div', { class: 'row wrap' },
          check('纸上居中', () => L.center, (v) => { L.center = v; relayout(); }),
          h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { L.margin = { t: 5, r: 5, b: 5, l: 5 }; relayout(); } }, '恢复 5 mm')),
        seg([['none', '无标记'], ['corner', '裁切角线'], ['dashed', '虚线框']], L.cut, (v) => { L.cut = v; relayout(); }, '裁切标记')),
      h('section', { class: 'sec print-settings-section' },
        h('span', { class: 'title' }, '流水号'),
        h('div', { class: 'grid3' },
          setNumber(L, 'start', '起始号', { min: -Infinity, round: true }),
          setNumber(L, 'pad', '位数', { min: 1, max: 10, round: true }),
          setNumber(L, 'step', '步长', { min: 1, round: true })),
        historyHost),
      varsSection(refresh),
      fold('箱规批量', 'printBatch', batchActive,
        check('按箱规批量打印', () => batchActive, toggleBatch),
        batchActive ? batchSection(relayout, refresh) : null));
    updateLabels();
  }


  // ---------------- 确认稿（发客户确认的 PDF）：每个货号一页，唛头按实际尺寸或等比缩小，带尺寸标注、箱规信息和签字栏 ----------------
  function apprOpts() {
    const saved = (Store.data.settings || {}).approval || {};
    return Object.assign({ company: '', land: 'auto', dims: true, info: true, sign: true, note: '' }, saved, { ver: (S.doc.lay && S.doc.lay.apprVer) || 'V1' });
  }
  const apprFields = (sp) => [
    ['货号 Item No.', sp.item], ['品名 Description', sp.name], ['颜色 Color', sp.color],
    ['每箱数量 Qty / Ctn', sp.qty ? `${sp.qty} PCS` : ''], ['外箱尺寸 Meas.', sp.l && sp.w && sp.h ? `${sp.l} × ${sp.w} × ${sp.h} cm` : ''],
    ['毛重 / 净重 G.W. / N.W.', sp.gw || sp.nw ? `${sp.gw || '-'} / ${sp.nw || '-'} kg` : ''], ['商品条码 EAN', sp.ean], ['箱码 ITF-14', sp.itf], ['箱数 Ctns', sp.ctns],
  ].concat((sp.extra || []).map((x) => [x.k, x.v])).filter((x) => x[1] != null && String(x[1]).trim() !== '');
  // 几面唛头怎么排：试 1–3 列，取缩放最大的；最大 1:1
  function apprArrange(boards, W, H, o) {
    const lab = 7, dimT = o.dims ? 6 : 0, dimL = o.dims ? 7 : 0, gap = 8;
    const mw = Math.max(...boards.map((b) => b.mark.w)), mh = Math.max(...boards.map((b) => b.mark.h));
    let best = null;
    for (let cols = 1; cols <= Math.min(3, boards.length); cols++) {
      const rows = Math.ceil(boards.length / cols);
      const s = Math.min(1, (W - cols * dimL - (cols - 1) * gap) / (cols * mw), (H - rows * (lab + dimT) - (rows - 1) * gap) / (rows * mh));
      if (!best || s > best.s + 1e-6) best = { cols, rows, s };
    }
    return Object.assign(best, { lab, dimT, dimL, gap, mw, mh });
  }
  function buildApproval(sp, o, pageNo, pages) {
    const land = o.land === 'land' || (o.land === 'auto' && (() => { const b = S.doc.boards; const w = Math.max(...b.map((x) => x.mark.w)), hh = Math.max(...b.map((x) => x.mark.h)); return b.length <= 2 && w > hh * 1.25 && w > 150; })());
    const PW = land ? 297 : 210, PH = land ? 210 : 297, mg = 14;
    const pg = h('div', { class: 'print-page appr', style: `width:${PW}mm;height:${PH}mm` });
    const A = (st, ...kids) => h('div', { style: 'position:absolute;' + st }, ...kids);
    // 页眉
    pg.appendChild(A(`left:${mg}mm;top:${mg}mm;right:${mg}mm;height:17mm;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:.45mm solid #111;padding-bottom:2.5mm;box-sizing:border-box`,
      h('div', null, o.company ? h('div', { class: 'ap-co' }, o.company) : null, h('div', { class: 'ap-title' }, '唛头确认稿 ', h('span', { class: 'ap-en' }, 'SHIPPING MARK APPROVAL'))),
      h('div', { class: 'ap-meta' }, h('div', null, `日期 Date：${today()}`), h('div', null, `版本 Ver.：${o.ver || 'V1'}　第 ${pageNo} / ${pages} 页`))));
    let y = mg + 17 + 4;
    // 箱规信息
    if (o.info && sp) {
      const fs = apprFields(sp), rows = Math.ceil(fs.length / 2), ih = rows * 5.6 + 2;
      if (fs.length) {
        pg.appendChild(A(`left:${mg}mm;top:${y}mm;right:${mg}mm;display:grid;grid-template-columns:1fr 1fr;column-gap:8mm;row-gap:0`,
          ...fs.map(([k, v]) => h('div', { class: 'ap-kv' }, h('span', { class: 'ap-k' }, k), h('span', { class: 'ap-v' }, String(v))))));
        y += ih + 3;
      }
    }
    // 底部：备注、签字栏
    let bottom = PH - mg;
    if (o.sign) {
      pg.appendChild(A(`left:${mg}mm;right:${mg}mm;bottom:${mg}mm;height:27mm;border:.35mm solid #111;padding:3mm 4mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between`,
        h('div', { class: 'ap-sign-t' }, '客户确认 Customer Approval'),
        h('div', { class: 'ap-sign-r' }, h('span', null, '☐ 确认无误，可以生产 Approved'), h('span', null, '☐ 修改后再确认 Revise as noted：______________________')),
        h('div', { class: 'ap-sign-r' }, h('span', null, '签字 Signature：____________________'), h('span', null, '日期 Date：______________'))));
      bottom -= 27 + 4;
    }
    if (o.note) {
      const lines = o.note.split('\n').length, nh = lines * 4.6 + 2;
      pg.appendChild(A(`left:${mg}mm;right:${mg}mm;top:${bottom - nh}mm;height:${nh}mm`, h('div', { class: 'ap-note' }, '备注 Remarks：' + o.note)));
      bottom -= nh + 3;
    }
    // 唛头
    const bs = S.doc.boards, W = PW - 2 * mg, H = bottom - y;
    const ar = apprArrange(bs, W, H, o), s = ar.s;
    const cellW = ar.dimL + ar.mw * s, cellH = ar.lab + ar.dimT + ar.mh * s;
    const totW = ar.cols * cellW + (ar.cols - 1) * ar.gap, totH = ar.rows * cellH + (ar.rows - 1) * ar.gap;
    const x0 = mg + (W - totW) / 2, y0 = y + Math.max(0, (H - totH) / 2);
    const L = S.doc.lay;
    bs.forEach((bd, i) => {
      const mk = bd.mark, c = i % ar.cols, r = Math.floor(i / ar.cols);
      const cx = x0 + c * (cellW + ar.gap), cy = y0 + r * (cellH + ar.gap);
      const bw = mk.w * s, bh = mk.h * s, bx = cx + ar.dimL + (ar.mw * s - bw) / 2, by = cy + ar.lab + ar.dimT;
      pg.appendChild(A(`left:${bx}mm;top:${cy}mm;width:${Math.max(bw, 60)}mm;white-space:nowrap`, h('div', { class: 'ap-lab' }, h('b', null, bs.length > 1 ? bd.name : '唛头'), `　${M.r1(mk.w)} × ${M.r1(mk.h)} mm　`, h('span', { class: 'ap-scale' }, s >= 0.999 ? '1:1 实际尺寸' : `按 ${Math.round(s * 100)}% 显示`))));
      if (o.dims) {
        pg.appendChild(A(`left:${bx}mm;top:${by - 4.2}mm;width:${bw}mm;height:3mm;border:solid #666;border-width:0 .2mm;box-sizing:border-box`,
          h('div', { style: 'position:absolute;left:0;right:0;top:1.5mm;border-top:.2mm solid #666' }), h('div', { class: 'ap-dim', style: 'position:absolute;left:50%;top:-.6mm;transform:translateX(-50%)' }, `${M.r1(mk.w)} mm`)));
        pg.appendChild(A(`left:${bx - 5.2}mm;top:${by}mm;width:3mm;height:${bh}mm;border:solid #666;border-width:.2mm 0;box-sizing:border-box`,
          h('div', { style: 'position:absolute;top:0;bottom:0;left:1.5mm;border-left:.2mm solid #666' }), h('div', { class: 'ap-dim', style: 'position:absolute;top:50%;left:1.5mm;transform:translate(-50%,-50%) rotate(-90deg)' }, `${M.r1(mk.h)} mm`)));
      }
      const holder = h('div', { style: `position:absolute;left:0;top:0;width:${mk.w}mm;height:${mk.h}mm;transform-origin:0 0;transform:translate(${bx}mm,${by}mm) scale(${s});overflow:hidden;background:#fff` });
      const ctx = Object.assign(dataCtx(i), { k: 1, u: 'mm', sn: M.serial(L, 0), total: previewBoxCount(S.doc), editor: false });
      if (sp) ctx.spec = sp;
      M.renderMark({ mark: mk, els: bd.els }, ctx, holder);
      pg.appendChild(holder);
      pg.appendChild(A(`left:${bx}mm;top:${by}mm;width:${bw}mm;height:${bh}mm;outline:.2mm solid #9a9a9a;pointer-events:none`));
    });
    pg.appendChild(A(`left:${mg}mm;right:${mg}mm;top:${PH - 9}mm`, h('div', { class: 'ap-foot' }, `${$('#file-name').value || UNTITLED} · ${specName(sp) || '未套用箱规'} · 颜色以实际印刷为准，条码请以实物扫码确认`)));
    return { pg, PW, PH };
  }
  function openApprovalModal() {
    if (moduleBlocked()) return;
    if (S.editingId) endEdit();
    const o = apprOpts();
    const all = Object.values(Store.data.specs).sort((a, b) => specName(a).localeCompare(specName(b), 'zh'));
    const rows = printMode(S.doc) === 'legacy' ? batchRows() : null;
    const picked = new Set(rows ? rows.map((r) => r.spec.id) : S.specId ? [S.specId] : []);
    const prevBox = h('div', { class: 'appr-prev' });
    const specsOf = () => all.filter((x) => picked.has(x.id));
    const draw = () => {
      prevBox.innerHTML = ''; prevBox.style.width = '';
      const list = specsOf(), sp = list[0] || curSpec();
      const { pg, PW } = buildApproval(sp, o, 1, Math.max(1, list.length));
      const wrap = h('div', { class: 'appr-sheet', style: `width:${PW}mm` }, pg);
      prevBox.appendChild(wrap);
      const sc = Math.min(1, (prevBox.clientWidth - 2) / wrap.offsetWidth || 0.4, (innerHeight * 0.62) / wrap.offsetHeight);
      prevBox.style.width = Math.ceil(wrap.offsetWidth * sc) + 'px';
      wrap.style.transform = `scale(${sc})`; prevBox.style.height = wrap.offsetHeight * sc + 'px';
      M.fitTexts(wrap);
      cnt.textContent = list.length ? `共 ${list.length} 页（每个货号一页）` : sp ? '共 1 页（当前箱规）' : '共 1 页 · 未套用箱规';
    };
    const cnt = h('span', { class: 'cap' });
    const specList = h('div', { class: 'appr-specs' }, all.length ? all.map((sp) => h('label', { class: 'check' },
      h('input', { type: 'checkbox', checked: picked.has(sp.id), onChange: (e) => { if (e.target.checked) picked.add(sp.id); else picked.delete(sp.id); draw(); } }), h('span', null, specName(sp)))) : h('span', { class: 'cap' }, '箱规库是空的'));
    const ck = (t, k) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!o[k], onChange: (e) => { o[k] = e.target.checked; draw(); } }), h('span', null, t));
    const field = (t, inp) => h('label', { class: 'field' }, h('span', { class: 'lbl' }, t), inp);
    openModal((m) => {
      m.classList.add('modal-wide');
      add(m, h('div', { class: 'modal-h' }, h('span', { class: 'title' }, '导出确认稿（PDF）'), null),
        h('div', { class: 'appr-grid' },
          h('div', { class: 'appr-form' },
            h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '哪些货号'), specList,
              h('div', { class: 'row' }, h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { all.forEach((x) => picked.add(x.id)); specList.querySelectorAll('input').forEach((i) => (i.checked = true)); draw(); } }, '全选'), h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onClick: () => { picked.clear(); specList.querySelectorAll('input').forEach((i) => (i.checked = false)); draw(); } }, '清空'))),
            field('公司名称（页眉）', h('input', { class: 'inp', value: o.company, placeholder: '例如 Keyue Electric Appliance', onInput: (e) => { o.company = e.target.value; draw(); } })),
            h('div', { class: 'grid2' },
              field('版本', h('input', { class: 'inp', value: o.ver, onInput: (e) => { o.ver = e.target.value; draw(); } })),
              field('纸张', h('select', { class: 'inp', onChange: (e) => { o.land = e.target.value; draw(); } }, [['auto', 'A4 自动'], ['port', 'A4 竖向'], ['land', 'A4 横向']].map(([v, t]) => h('option', { value: v, selected: o.land === v }, t))))),
            field('备注（可不填）', h('textarea', { class: 'inp', rows: 2, style: 'height:auto;padding:6px 10px', value: o.note, placeholder: '例如：唛头印在纸箱两侧，黑色单色印刷', onInput: (e) => { o.note = e.target.value; draw(); } })),
            h('div', { class: 'sec' }, ck('尺寸标注', 'dims'), ck('箱规信息（货号、尺寸、重量…）', 'info'), ck('客户签字栏', 'sign'))),
          h('div', { class: 'appr-right' }, prevBox, cnt)),
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:center' },
          null,
          h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onClick: closeModal }, '取消'),
            h('button', { class: 'btn btn-primary', type: 'button', onClick: () => { closeModal(); exportApproval(specsOf(), o); } }, '导出 PDF'))));
    });
    requestAnimationFrame(draw); draw();
  }
  async function exportApproval(list, o) {
    // 记住公司名等选项（所有电脑共用）；版本号跟着这个唛头文件
    Store.putSettings({ approval: { company: o.company, land: o.land, dims: o.dims, info: o.info, sign: o.sign, note: o.note } });
    if (S.doc.lay.apprVer !== o.ver) { S.doc.lay.apprVer = o.ver; checkpoint(); renderSaveState(); }
    const specs = list.length ? list : [curSpec()];
    const root = $('#print-root'); root.innerHTML = '';
    let size = null;
    specs.forEach((sp, i) => {
      const { pg, PW, PH } = buildApproval(sp, o, i + 1, specs.length);
      size = size || [PW, PH];
      pg.style.height = `${PH - 0.6}mm`;
      root.appendChild(h('div', { class: 'print-wrap' }, pg));
    });
    $('#page-style').textContent = `@page { size: ${size[0]}mm ${size[1]}mm; margin: 0; }`;
    try { await document.fonts.ready; } catch (e) {}
    root.style.cssText = 'display:block;position:fixed;left:-100000px;top:0;visibility:hidden';
    M.fitTexts(root);
    root.style.cssText = '';
    // 浏览器“存储为 PDF”用网页标题当文件名
    const t0 = document.title, nm = ($('#file-name').value || '唛头').replace(/[\\/:*?"<>|]/g, '-');
    document.title = `唛头确认稿-${nm}-${specs.length === 1 ? specName(specs[0]) || '未套用箱规' : specs.length + '个货号'}-${today()}`.replace(/[\\/:*?"<>|]/g, '-');
    const restore = () => { document.title = t0; window.removeEventListener('afterprint', restore); };
    if (DESK && window.cartonly.savePDF) {
      try {
        const r = await window.cartonly.savePDF(document.title);
        if (r && r.ok) toast('已导出 PDF');
      } catch {
        toast('PDF 导出失败');
      } finally {
        restore();
      }
      return;
    }
    window.addEventListener('afterprint', restore);
    window.print();
    setTimeout(restore, 1500);
  }
  function printablePage(plan, index) {
    const page = buildPage(plan, index, false);
    // 留出换算到像素时的微小误差，避免一张纸拆成两页。
    page.style.height = `${Math.max(1, plan.ph - 0.6)}mm`;
    return page;
  }

  async function preparePrint(plan, ranges) {
    const root = $('#print-root');
    root.replaceChildren();
    // 每页放进一个比纸张略矮的外框，页面本身做成不可拆分的整块：
    // 浏览器把毫米换算成像素时只要多出一点，就会把页面拆开（Safari 多出空白页，Edge 把元素挤到下一页）
    for (const { from, to } of ranges || [{ from: 0, to: plan.pages - 1 }]) {
      for (let p = from; p <= to; p++) root.appendChild(h('div', { class: 'print-wrap' }, printablePage(plan, p)));
    }
    $('#page-style').textContent = `@page { size: ${plan.pw}mm ${plan.ph}mm; margin: 0; }`;
    // 屏幕上 #print-root 是隐藏的，量不到文字宽度：临时放到屏幕外量完“自动压窄”再打印
    root.style.cssText = 'display:block;position:fixed;left:-100000px;top:0;visibility:hidden';
    try {
      root.getBoundingClientRect();
      await document.fonts.ready;
      M.fitTexts(root);
      return measurePrintIssues(root, plan);
    } finally { root.style.cssText = ''; }
  }

  function printOutput(plan) {
    const root = $('#print-root'), images = new Map();
    // 同一张图片可能重复出现在几百页上，快照只传一次图片数据。
    for (const image of root.querySelectorAll('img[src^="data:"]')) {
      const source = image.getAttribute('src');
      if (!images.has(source)) images.set(source, images.size);
      image.dataset.printImage = images.get(source);
      image.removeAttribute('src');
    }
    return { widthMm: plan.pw, heightMm: plan.ph, markup: root.innerHTML, images: [...images.keys()] };
  }

  function recordPrint(entries) {
    try {
      Store.putSettings({ printLog: entries.concat((Store.data.settings || {}).printLog || []).slice(0, 300) });
      $('#right-body .last-print')?.dispatchEvent(new Event('printrecorded'));
    } catch (e) { /* 记录失败不影响打印 */ }
  }

  function printPageRanges(value, pageCount) {
    const text = value.trim().replace(/[–—－]/g, '-');
    if (!text) return undefined;
    const ranges = text.split(/[,，]/).map((part) => {
      const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if (!match) throw new Error('请输入有效页码，例如 1-3,5。');
      const from = Number(match[1]), to = Number(match[2] || match[1]);
      if (from < 1 || from > to || to > pageCount) throw new Error(`页码应在 1 到 ${pageCount} 之间。`);
      return { from: from - 1, to: to - 1 };
    }).sort((a, b) => a.from - b.from);
    const merged = [];
    for (const current of ranges) {
      const previous = merged.at(-1);
      if (previous && current.from <= previous.to + 1) previous.to = Math.max(previous.to, current.to);
      else merged.push(current);
    }
    return merged;
  }

  const LAST_PRINTER_KEY = 'cm.lastPrinter';
  let printJobActive = false;
  function printJobNotice(message, failed = false) {
    const notice = $('#print-job-notice');
    notice.hidden = !message;
    notice.classList.toggle('failed', failed);
    notice.firstElementChild.textContent = message;
    notice.lastElementChild.hidden = !failed;
  }
  $('#print-job-notice button').addEventListener('click', () => printJobNotice(''));

  async function submitPrint(output, options, entries) {
    printJobActive = true;
    printJobNotice('正在提交打印…');
    try {
      const result = await window.cartonly.printLabels(output, options);
      if (!result.ok) throw new Error('打印提交失败');
      recordPrint(entries);
      printJobNotice('');
      toast('已提交打印');
    } catch {
      printJobNotice('打印提交失败，请检查打印机后重试。', true);
    } finally {
      printJobActive = false;
      $('#print-preview')?.dispatchEvent(new Event('printjobfinished'));
    }
  }

  function pickPrintFile(excluded, onPick, excludedPaths) {
    const available = new Map((LocalFiles ? [] : Object.values(Store.data.templates)).map((doc) => [doc.id, doc]));
    files.forEach((tab) => available.set(tab.id, tab.doc));
    const docs = [...available.values()].filter((doc) => !excluded.has(doc.id)
      && (LocalFiles ? !excludedPaths.has(files.get(doc.id)?.project?.key) : !Store.data.trash.templates[doc.id]))
      .sort((a, b) => (HOME.recent[b.id] || b.updatedAt || 0) - (HOME.recent[a.id] || a.updatedAt || 0));
    const sourceFor = (doc) => printSource(prepareDoc(M.clone(doc)));
    const stats = new Map();
    const list = h('div', { class: 'print-file-list' });
    const status = h('p', { class: 'cap print-preview-status', role: 'status' });
    const search = h('input', { class: 'inp', type: 'search', 'aria-label': '搜索文件', placeholder: '搜索文件名或货号', onInput: draw });
    const fromDisk = LocalFiles ? h('button', { class: 'btn', type: 'button', onClick: chooseFromDisk }, '从电脑选择…') : null;
    const dialog = h('dialog', { class: 'modal print-file-picker', 'aria-labelledby': 'print-file-title' },
      h('div', { class: 'modal-h' }, h('span', { class: 'title', id: 'print-file-title' }, '加入其他文件'),
        h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => dialog.close() }, '返回预览')),
      fromDisk, search, list, status);
    function addSource(source) {
      const error = onPick(source);
      if (error) status.textContent = error;
      else dialog.close();
    }
    async function chooseFromDisk() {
      fromDisk.disabled = true;
      try {
        const [path] = await LocalFiles.choose(localDirectory(), false);
        if (!path || !dialog.open) return;
        const { project, doc } = await readNativeFile(path);
        if (!dialog.open) return;
        if (excludedPaths.has(project.key)) { status.textContent = '这个文件已在本次打印中。'; return; }
        const opened = tabForProject(project.path);
        if (opened) { addSource(sourceFor(opened.doc)); return; }
        if (excluded.has(doc.id) || files.has(doc.id)) doc.id = 't' + M.uid();
        addSource(printSource(prepareDoc(doc), project));
      } catch { status.textContent = '无法读取所选唛头文件。'; }
      finally { fromDisk.disabled = false; }
    }
    function draw() {
      const query = search.value.trim().toLocaleLowerCase();
      list.replaceChildren();
      docs.forEach((doc) => {
        const name = fileName(doc), folder = fileFolder(doc)?.name, draft = files.get(doc.id)?.draftText;
        if (!stats.has(doc.id)) {
          const source = sourceFor(doc), specs = new Set();
          source.groups.forEach((g) => g.faces.forEach(({i}) => {
            const sp = itemCtx(source, i, g).spec;
            if (sp) { specs.add(specName(sp)); if (sp.item) specs.add(sp.item); }
          }));
          stats.set(doc.id, { total: source.total, specs: [...specs] });
        }
        const { total, specs } = stats.get(doc.id);
        if (query && ![name, folder, ...specs].join(' ').toLocaleLowerCase().includes(query)) return;
        const detail = [folder, draft ? '未保存草稿' : doc.updatedAt ? fmtTime(doc.updatedAt) : null, specs.slice(0, 2).join(' · ')].filter(Boolean).join(' · ');
        list.appendChild(h('button', { class: 'print-file-option', type: 'button', disabled: !total,
          onClick: () => addSource(sourceFor(doc)) }, h('span', null, h('strong', null, name), detail ? h('span', { class: 'cap' }, detail) : null),
          h('span', { class: 'cap' }, total ? `${total} 张` : '未设置打印数量')));
      });
      if (!list.childElementCount) list.appendChild(h('p', { class: 'cap' }, docs.length ? '没有匹配的文件。' : '没有其他可加入的文件。'));
    }
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.appendChild(dialog);
    draw();
    dialog.showModal();
  }

  function openPrintPreview(plan) {
    let index = 0;
    let preparing = false;
    let printerReady = false;
    let emptyJob = false;
    let problems = [];
    const gap = 16;
    let pageStep = 1;
    let topPadding = gap;
    const papers = new Map();
    const stack = h('div', { class: 'print-preview-stack' });
    const edit = () => {
      const issue = plan.sources.length === 1 && preflight(plan).find((item) => item.bi != null);
      dialog.close();
      if (issue) goIssue(issue); else setMode('design');
    };
    const empty = h('div', { class: 'print-preview-empty', hidden: true }, ic('document'),
      h('strong', { role: 'status' }, '没有可打印的唛头内容'),
      h('button', { class: 'btn btn-primary', type: 'button', onClick: edit }, '返回编辑'));
    const area = h('div', { class: 'print-preview-area', role: 'region', 'aria-label': '打印页预览', tabindex: 0 }, stack, empty);
    const count = h('span', { class: 'cap print-preview-count', 'aria-live': 'polite' });
    const status = h('span', { class: 'cap print-preview-status', role: 'status' });
    const summary = h('span', { class: 'cap print-preview-summary', 'aria-live': 'polite' });
    const review = h('div', { class: 'print-preview-review' });
    const accepted = h('input', { type: 'checkbox', onChange: syncSend });
    const jobFiles = h('div', { class: 'print-job-files', 'aria-label': '本次打印文件' });
    const addFile = h('button', { type: 'button', class: 'btn', onClick: () => pickPrintFile(new Set(plan.sources.map(({doc}) => doc.id)), (source) => {
      const next = computeLayout(plan.sources[0], [...plan.sources.slice(1), source]);
      if (next.err) return next.err;
      updatePlan(next, true);
      return '';
    }, new Set(plan.sources.map((source) => source.projectKey).filter(Boolean))) }, ic('plus'), '加入其他文件');
    const printer = h('select', { class: 'inp', disabled: true, onChange: () => {
      try { localStorage.setItem(LAST_PRINTER_KEY, printer.value); } catch (e) {}
      syncSend();
    } }, h('option', { value: '' }, '正在读取打印机…'));
    const setPrinterPlaceholder = (text) => printer.options[0].replaceWith(h('option', { value: '' }, text));
    const copies = h('input', { class: 'inp', type: 'number', min: 1, max: 999, step: 1, value: 1, required: true });
    const rangeError = h('span', { id: 'print-range-error', class: 'cap print-preview-status', role: 'status' });
    const range = h('input', { class: 'inp', type: 'text', placeholder: '全部，或填写 1-3,5', 'aria-label': '页码', 'aria-describedby': rangeError.id,
      onInput: () => { if (range.hasAttribute('aria-invalid')) validateRange(); } });
    const previous = h('button', { type: 'button', class: 'btn', onClick: () => scrollToPage(index - 1) }, '上一页');
    const next = h('button', { type: 'button', class: 'btn', onClick: () => scrollToPage(index + 1) }, '下一页');
    const pagination = h('div', { class: 'print-preview-pages' }, previous, count, next);
    const cancel = h('button', { type: 'button', class: 'btn', onClick: () => dialog.close() }, '返回排版');
    const send = h('button', { type: 'button', class: 'btn btn-primary', onClick: () => submit(false) }, '打印');
    const savePDF = DESK_PRINT && window.cartonly.exportPrintPDF
      ? h('button', { type: 'button', class: 'btn', onClick: () => submit(true) }, '导出打印 PDF…') : null;
    const printFields = DESK_PRINT ? h('div', { class: 'print-device-fields' },
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, '打印机'), printer),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, '整份任务的份数'), copies),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, '页码'), range, rangeError)) : null;
    const dialog = h('dialog', { id: 'print-preview', class: 'print-preview', 'aria-labelledby': 'print-preview-title' },
      h('div', { class: 'print-preview-head' },
        h('span', { id: 'print-preview-title', class: 'title' }, '打印预览'),
        summary),
      h('div', { class: 'print-preview-body' }, area,
        h('div', { class: 'print-preview-settings' },
          review,
          h('section', { class: 'sec print-job' }, h('span', { class: 'title' }, '本次打印'), jobFiles, addFile),
          printFields,
          status)),
      h('div', { class: 'print-preview-foot' }, pagination,
        h('div', { class: 'spacer' }), cancel, savePDF, send));

    function syncSend() {
      const blocked = preparing || emptyJob || (problems.length > 0 && !accepted.checked);
      send.disabled = blocked || (DESK_PRINT && (printJobActive || !printer.value));
      send.textContent = printJobActive ? '正在提交…' : '打印';
      if (savePDF) savePDF.disabled = blocked;
    }
    function renderReview(issues) {
      const known = new Set(problems.map((item) => item.msg));
      problems = issues.filter((item) => item.lv === 'bad');
      if (problems.some((item) => !known.has(item.msg))) accepted.checked = false;
      const reminders = issues.filter((item) => item.lv !== 'info');
      emptyJob = !plan.sources.some((source) => source.printable);
      stack.hidden = pagination.hidden = emptyJob;
      empty.hidden = !emptyJob;
      if (printFields) printFields.hidden = emptyJob;
      area.tabIndex = emptyJob ? -1 : 0;
      const fix = plan.sources.length === 1 && reminders.find((item) => item.bi != null);
      review.replaceChildren();
      if (!emptyJob && reminders.length) {
        add(review, h('details', { open: !!problems.length },
          h('summary', null, problems.length ? `有 ${problems.length} 个问题待确认` : `有 ${reminders.length} 个打印提醒`),
          h('ul', null, reminders.map((item) => h('li', null, item.msg)))),
          fix ? h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { dialog.close(); goIssue(fix); } }, '返回编辑') : null,
          problems.length ? h('label', { class: 'check' }, accepted, '我已检查，继续输出') : null);
      }
      syncSend();
    }
    function renderJob() {
      renderReview(preflight(plan));
      summary.textContent = emptyJob ? '' : printSummary(plan) + ` · 打印比例 ${Math.round(plan.scale * 100)}%`;
      jobFiles.replaceChildren(...plan.sources.map((source, i) => h('div', { class: 'print-job-file' },
        h('strong', null, fileName(source.doc)), h('span', { class: 'cap' }, source.printable === source.total ? `${source.total} 张` : `${source.printable} 张有内容`),
        i > 0 ? h('button', { class: 'btn btn-icon btn-sm btn-ghost', type: 'button', 'aria-label': `移出${fileName(source.doc)}`, onClick: () => {
          updatePlan(computeLayout(plan.sources[0], plan.sources.slice(1).filter((x) => x !== source)));
        } }, '×') : null)));
    }
    function updatePlan(next, appended = false) {
      if (preparing) return;
      plan = next;
      accepted.checked = false;
      if (appended) {
        const firstAdded = next.items.findIndex((it) => it?.source === next.sources.at(-1));
        index = Math.max(0, Math.floor(firstAdded / next.per));
      } else index = Math.min(index, next.pages - 1);
      papers.clear(); stack.replaceChildren();
      status.textContent = '';
      if (range.hasAttribute('aria-invalid')) validateRange();
      renderJob(); fitPaper();
    }
    function fitPaper() {
      if (!dialog.open) return;
      if (emptyJob) return;
      const width = plan.pw * PXMM, height = plan.ph * PXMM;
      const zoom = Math.min(1, (area.clientWidth - 2 * gap) / width, (area.clientHeight - 2 * gap) / height);
      const pageHeight = Math.floor(height * zoom);
      pageStep = pageHeight + gap;
      topPadding = Math.floor((area.clientHeight - pageHeight) / 2);
      stack.style.setProperty('--preview-zoom', zoom);
      stack.style.setProperty('--preview-paper-height', `${pageHeight}px`);
      stack.style.width = `${width * zoom}px`;
      stack.style.height = `${2 * topPadding + plan.pages * pageStep - gap}px`;
      papers.forEach((paper, pageIndex) => { paper.style.top = `${topPadding + pageIndex * pageStep}px`; });
      scrollToPage(index);
    }

    function scrollToPage(pageIndex) {
      area.scrollTop = pageIndex * pageStep;
      renderVisiblePages();
    }

    function renderVisiblePages() {
      if (emptyJob) return;
      index = Math.max(0, Math.min(plan.pages - 1, Math.round(area.scrollTop / pageStep)));
      const label = `第 ${index + 1} / ${plan.pages} 页`;
      if (count.textContent !== label) {
        count.textContent = label;
        previous.disabled = index === 0;
        next.disabled = index === plan.pages - 1;
      }

      // 批量任务只渲染视口附近的纸页，滚动条仍覆盖全部页。
      const around = Math.ceil(area.clientHeight / (2 * pageStep)) + 1;
      const first = Math.max(0, index - around), last = Math.min(plan.pages - 1, index + around);
      papers.forEach((paper, pageIndex) => {
        if (pageIndex >= first && pageIndex <= last) return;
        paper.remove();
        papers.delete(pageIndex);
      });
      for (let p = last; p >= first; p--) {
        if (papers.has(p)) continue;
        const page = printablePage(plan, p);
        const paper = h('div', {
          class: 'print-preview-paper',
          style: `top:${topPadding + p * pageStep}px`,
        }, page);
        stack.insertBefore(paper, papers.get(p + 1) || null);
        papers.set(p, paper);
        document.fonts.ready.then(() => { if (page.isConnected) M.fitTexts(page); });
      }
    }

    function validateRange() {
      try {
        const ranges = printPageRanges(range.value, plan.pages);
        range.removeAttribute('aria-invalid');
        rangeError.textContent = '';
        return ranges;
      } catch (error) {
        range.setAttribute('aria-invalid', 'true');
        if (rangeError.textContent !== error.message) rangeError.textContent = error.message;
        return null;
      }
    }
    async function submit(exporting) {
      if ((exporting ? savePDF : send).disabled) return;
      status.textContent = '';
      if (!exporting && DESK_PRINT && !copies.reportValidity()) return;
      const pageRanges = DESK_PRINT ? validateRange() : undefined;
      if (pageRanges === null) {
        range.focus();
        return;
      }
      preparing = true;
      cancel.disabled = printer.disabled = copies.disabled = range.disabled = addFile.disabled = accepted.disabled = true;
      syncSend();
      if (exporting) savePDF.textContent = '正在导出…';
      try {
        const issues = await preparePrint(plan, pageRanges);
        renderReview(preflight(plan, issues));
        if (emptyJob || (problems.length && !accepted.checked)) {
          review.scrollIntoView({ block: 'nearest' });
          return;
        }
        if (!DESK_PRINT) {
          window.print();
          dialog.close();
          recordPrint(printLogEntries(plan, pageRanges));
          return;
        }
        const output = printOutput(plan);
        if (exporting) {
          const name = `${fileName(plan.sources[0].doc)}${plan.sources.length > 1 ? '-合版' : ''}-打印`;
          const result = await window.cartonly.exportPrintPDF(name, output);
          if (result.ok) {
            dialog.close();
            toast('已导出打印 PDF');
          }
          return;
        }
        const options = { deviceName: printer.value, copies: copies.valueAsNumber };
        const entries = printLogEntries(plan, pageRanges);
        dialog.close();
        void submitPrint(output, options, entries);
      } catch {
        status.textContent = exporting ? 'PDF 导出失败，请重试。' : '准备打印页面失败，请重试。';
      } finally {
        if (DESK_PRINT) $('#print-root').replaceChildren();
        preparing = false;
        cancel.disabled = copies.disabled = range.disabled = addFile.disabled = accepted.disabled = false;
        printer.disabled = !printerReady;
        if (savePDF) savePDF.textContent = '导出打印 PDF…';
        syncSend();
      }
    }

    const observer = new ResizeObserver(fitPaper);
    area.addEventListener('scroll', renderVisiblePages, { passive: true });
    dialog.addEventListener('cancel', (event) => { if (preparing) event.preventDefault(); });
    dialog.addEventListener('printjobfinished', syncSend);
    dialog.addEventListener('close', () => { observer.disconnect(); dialog.remove(); }, { once: true });
    document.body.appendChild(dialog);
    renderJob();
    dialog.showModal();
    fitPaper();
    if (emptyJob) empty.querySelector('button')?.focus();
    observer.observe(area);
    if (!DESK_PRINT) return;
    window.cartonly.listPrinters().then((printers) => {
      if (!dialog.open) return;
      if (!printers.length) { setPrinterPlaceholder('未找到可用打印机'); return; }
      let remembered = '';
      try { remembered = localStorage.getItem(LAST_PRINTER_KEY) || ''; } catch (e) {}
      const preferred = printers.find((item) => item.name === remembered) || printers.find((item) => item.isDefault);
      const options = printers.map((item) => h('option', {
        value: item.name,
      }, item.displayName || item.name));
      if (!preferred) options.unshift(h('option', { value: '', disabled: true }, '选择打印机'));
      printer.options[0].replaceWith(...options);
      printer.value = preferred?.name || '';
      printerReady = true; printer.disabled = preparing; syncSend();
    }).catch(() => { setPrinterPlaceholder('无法读取打印机'); });
  }

  async function doPrint() {
    if ($('#print-preview')?.open || moduleBlocked()) return;
    if (S.editingId) endEdit();
    if (S.mode !== 'layout') setMode('layout');
    const plan = computeLayout();
    if (plan.err) { toast(plan.err); return; }
    openPrintPreview(plan);
  }

  // ---------------- 设置页 ----------------
  let setTab = 'mark', cfgDraft = null, cfgSaveT = null;
  function setCfg(path, v) {
    // path 如 'lay.margin.t'；只保存和内置默认值不同的修改
    if (!cfgDraft) cfgDraft = M.clone((Store.data.settings || {}).prefs || {});
    const ks = path.split('.'); let o = cfgDraft;
    ks.slice(0, -1).forEach((k) => { if (!isObj(o[k])) o[k] = {}; o = o[k]; });
    o[ks[ks.length - 1]] = v;
    Store.data.settings = Object.assign({}, Store.data.settings, { prefs: cfgDraft });
    applyCfg();
    const st = document.getElementById('cfg-state'); if (st) st.textContent = '正在保存…';
    clearTimeout(cfgSaveT);
    cfgSaveT = setTimeout(async () => {
      await Store.putSettings({ prefs: cfgDraft });
      const st2 = document.getElementById('cfg-state');
      if (st2) st2.textContent = Store.online ? TXT('已保存到软路由') : '已暂存到本机，连上软路由后自动同步';
    }, 400);
  }
  const CFG_TABS = [['mark', '新建唛头'], ['text', '文字'], ['lay', '排版打印'], ['code', '条码与二维码'], ['globals', '全局字段与日期'], ['edit', '编辑操作'], ['data', '数据与备份'], ['keys', '快捷键'], ['about', '关于']];
  function openSettings(tab) {
    if (tab) setTab = tab;
    cfgDraft = null;
    openModal((m) => {
      m.className = 'modal settings';
      const nav = h('nav', { class: 'set-nav', 'aria-label': '设置分类' });
      const main = h('div', { class: 'set-main' });
      const draw = () => {
        nav.innerHTML = ''; main.innerHTML = '';
        add(nav, h('div', { class: 'set-nav-h' }, h('span', { class: 'title' }, '设置'), null),
          CFG_TABS.map(([id, t]) => h('button', { type: 'button', class: 'set-tab' + (setTab === id ? ' on' : ''), 'aria-current': setTab === id ? 'page' : null,
            onClick: () => { setTab = id; draw(); nav.querySelector('.set-tab.on')?.focus({ preventScroll: true }); } }, t)),
          h('div', { class: 'spacer' }),
          h('button', { class: 'btn btn-sm btn-ghost btn-danger', type: 'button', onClick: async () => {
            if (!confirm('把所有设置恢复成默认值？（全局字段的内容也会清空，箱规、唛头、模块不受影响）')) return;
            cfgDraft = {}; Store.data.settings = Object.assign({}, Store.data.settings, { prefs: {} }); applyCfg();
            await Store.putSettings({ prefs: {} }); draw(); toast('已恢复默认设置');
          } }, '恢复全部默认设置'));
        add(main,
          h('div', { class: 'set-head' }, h('span', { class: 'title', style: 'font-size:17px' }, (CFG_TABS.find((x) => x[0] === setTab) || [])[1]),
            h('div', { class: 'row' }, h('span', { id: 'cfg-state', class: 'cap' }), h('button', { class: 'btn', type: 'button', onClick: () => { closeModal(); renderAll(); } }, '完成'))),
          SET_PAGES[setTab](draw));
      };
      add(m, nav, main);
      draw();
    });
  }
  const setNote = (t) => h('p', { class: 'cap', style: 'margin:0' }, t);
  const SET_PAGES = {
    mark: () => {
      const c = cfg().mark;
      return h('div', { class: 'set-body' },
        setNote('点“新建唛头”选“空白”时，用这里的尺寸；选其他起点时用起点自带的尺寸。安全边距、外框对所有新建的唛头生效。已有的唛头不变。'),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '默认尺寸'),
          h('div', { class: 'grid2' },
            numInput('宽 mm', () => cfg().mark.w, (v) => setCfg('mark.w', Math.max(10, v)), { pre: 'W', step: 1, min: 10, scrub: 0.25 }),
            numInput('高 mm', () => cfg().mark.h, (v) => setCfg('mark.h', Math.max(10, v)), { pre: 'H', step: 1, min: 10, scrub: 0.25 })),
          h('div', { class: 'chips' }, markPresets().map((p) => h('button', { class: 'chip', type: 'button', onClick: (e) => { setCfg('mark.w', p.w); setCfg('mark.h', p.h); refreshBinds(); } }, p.n ? `${p.n} ${p.w}×${p.h}` : `${p.w}×${p.h}`))),
          h('button', { class: 'btn btn-sm', type: 'button', style: 'align-self:flex-start', onClick: () => { setCfg('mark.w', S.doc.mark.w); setCfg('mark.h', S.doc.mark.h); refreshBinds(); toast(`默认尺寸改为 ${S.doc.mark.w} × ${S.doc.mark.h} mm`); } }, `用当前唛头的尺寸（${S.doc.mark.w} × ${S.doc.mark.h}）`)),
        h('div', { class: 'sec' },
          numInput('安全边距 mm', () => cfg().mark.safe, (v) => setCfg('mark.safe', Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon: 'nsafe' }),
          check('新建时带外框线', () => c.border, (v) => setCfg('mark.border', v)),
          numInput('外框线宽 mm', () => cfg().mark.bw, (v) => setCfg('mark.bw', Math.max(0.1, v)), { step: 0.1, min: 0.1, scrub: 0.02, icon: 'nsw' })));
    },
    text: (redraw) => {
      const c = cfg().text;
      const sample = h('div', { class: 'set-sample' });
      const drawSample = () => {
        sample.innerHTML = '';
        const el = M.newText('ITEM NO.: DEMO-A100\n中国制造 MADE IN CHINA', {});
        const n = M.renderEl(Object.assign(el, { id: 'sample' }), { k: 3.2, u: 'px', editor: false, noTextScale: true });
        n.style.position = 'relative'; n.style.left = '0'; n.style.top = '0'; n.style.width = 'auto'; n.style.height = 'auto';
        n._inner.style.position = 'relative';
        sample.appendChild(n);
      };
      drawSample();
      const set = (k, v) => { setCfg('text.' + k, v); drawSample(); };
      const selT = selEls().find((e) => e.type === 'text');
      return h('div', { class: 'set-body' },
        setNote('新加的文字、字段行、组合块里没有单独指定的样式，都用这里的默认值。'),
        sample,
        h('div', { class: 'sec' },
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, '字体'), h('select', { class: 'inp', onChange: (e) => set('font', e.target.value) }, Object.keys(M.FONTS).map((k) => h('option', { value: k, selected: c.font === k }, M.FONTS[k].label)))),
          h('div', { class: 'grid2' },
            numInput('字号 pt', () => cfg().text.fs, (v) => set('fs', Math.max(2, v)), { step: 0.5, min: 2, scrub: 0.25, icon: 'nfs' }),
            numInput('字重', () => cfg().text.weight, (v) => set('weight', v), { step: 10, min: 100, max: 1000, scrub: 4, pre: 'B', label: true }),
            numInput('字宽 %', () => cfg().text.wdth, (v) => set('wdth', Math.max(25, Math.min(151, v))), { step: 1, min: 25, max: 151, scrub: 0.5, icon: 'ndrag' }),
            numInput('行距', () => cfg().text.lh, (v) => set('lh', Math.max(0.5, v)), { step: 0.01, min: 0.5, scrub: 0.005, icon: 'nlh' }),
            numInput('字距 em', () => cfg().text.ls, (v) => set('ls', v), { step: 0.005, scrub: 0.001, icon: 'nls' }))),
        selT ? h('button', { class: 'btn', type: 'button', style: 'align-self:flex-start', onClick: () => { ['font', 'fs', 'weight', 'wdth', 'lh', 'ls'].forEach((k) => setCfg('text.' + k, selT[k])); redraw(); toast('已把选中文字的样式设为默认'); } }, '用当前选中文字的样式') : setNote('提示：先在画板上选中一段文字再打开设置，可以一键把它的样式设为默认。'));
    },
    lay: (redraw) => {
      const L = cfg().lay;
      const set = (k, v) => setCfg('lay.' + k, v);
      const layoutKeys = ['paper', 'pw', 'ph', 'orient', 'margin', 'gap', 'mode', 'cols', 'rows', 'fit', 'scale', 'autoRotate', 'center', 'cut', 'pad', 'step'];
      return h('div', { class: 'set-body' },
        setNote('新建唛头时的排版打印设置。已有的唛头保留各自的设置。'),
        h('div', { class: 'row wrap' },
          h('button', { class: 'btn', type: 'button', onClick: () => { const cur = M.clone(S.doc.lay); layoutKeys.forEach((k) => cur[k] != null && set(k, cur[k])); redraw(); toast('已把当前唛头的排版设置存为默认'); } }, '把当前唛头的排版设置存为默认'),
          h('button', { class: 'btn', type: 'button', onClick: () => { const preset = defaultLay(); layoutKeys.forEach((k) => { S.doc.lay[k] = preset[k]; }); checkpoint(); toast('已把默认排版套用到当前唛头'); } }, '把默认值套用到当前唛头')),
        printPaperControls(() => cfg().lay, (change) => {
          Object.entries(change).forEach(([key, value]) => set(key, value));
        }),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '页边距 mm'),
          h('div', { class: 'grid4' }, [['t', '上', 'marginTop'], ['r', '右', 'marginRight'], ['b', '下', 'marginBottom'], ['l', '左', 'marginLeft']].map(([k, t, icon]) => numInput(t, () => cfg().lay.margin[k], (v) => set('margin.' + k, Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon }))),
          h('div', { class: 'grid2' },
            numInput('左右间距', () => cfg().lay.gap.x, (v) => set('gap.x', Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon: 'printGapX' }),
            numInput('上下间距', () => cfg().lay.gap.y, (v) => set('gap.y', Math.max(0, v)), { step: 0.5, min: 0, scrub: 0.1, icon: 'printGapY' })),
          check('整体在纸上居中', () => L.center, (v) => set('center', v))),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '排列'),
          seg([['grid', '', '指定行列', 'grid'], ['auto', '', '按原尺寸排满', 'fillPg']], L.mode, (v) => { set('mode', v); redraw(); }, '排列方式'),
          h('div', { class: 'grid2' },
            numInput('每行几个', () => cfg().lay.cols, (v) => set('cols', Math.max(1, Math.round(v))), { step: 1, min: 1, drag: false }),
            numInput('每页几行', () => cfg().lay.rows, (v) => set('rows', Math.max(1, Math.round(v))), { step: 1, min: 1, drag: false })),
          seg([[true, '', '缩放到格子大小', 'fit'], [false, '', '固定比例', 'lock']], !!L.fit, (v) => { set('fit', v); redraw(); }, '大小'),
          numInput('固定比例时的缩放 %', () => cfg().lay.scale, (v) => set('scale', Math.max(5, v)), { step: 0.1, min: 5, stepOnly: true, icon: 'scale' }),
          check('自动转 90°', () => L.autoRotate, (v) => set('autoRotate', v))),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '裁切标记'),
          seg([['none', '', '不要', 'cutNone'], ['corner', '', '角线', 'cutCorner'], ['dashed', '', '虚线框', 'cutDash']], L.cut, (v) => { set('cut', v); redraw(); }, '裁切标记')),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '流水号'),
          h('div', { class: 'grid2' },
            numInput('位数', () => cfg().lay.pad, (v) => set('pad', Math.max(1, Math.min(10, Math.round(v)))), { step: 1, min: 1, max: 10, drag: false }),
            numInput('步长', () => cfg().lay.step, (v) => set('step', Math.max(1, Math.round(v))), { step: 1, min: 1, drag: false })),
          setNote('起始号和打印数量每次都不一样，所以不放在默认设置里，新唛头从 1 开始。')));
    },
    code: (redraw) => h('div', { class: 'set-body' },
      h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '二维码默认容错等级'),
        seg([['L', 'L', '7%'], ['M', 'M', '15%'], ['Q', 'Q', '25%'], ['H', 'H', '30%']], cfg().qrEc, (v) => { setCfg('qrEc', v); redraw(); }, '二维码容错等级'),
        setNote('新插入的二维码用这个等级。外箱容易磨损时建议 Q。')),
      h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '条码印刷参考尺寸'),
        h('table', { class: 'set-table' },
          h('tr', null, h('th', null, '类型'), h('th', null, '标准宽度'), h('th', null, '说明')),
          [['EAN-13', '37.3 mm', '可缩放 80%–200%'], ['EAN-8', '26.7 mm', '小包装用'], ['UPC-A', '37.3 mm', '北美市场'], ['ITF-14', '约 152 × 41 mm', '外箱条码，含保护框，可缩到 62.5%'], ['Code 128', '随内容变化', '最细条不小于 0.25 mm'], ['二维码', '≥ 20 mm', '内容越多需要越大']].map((r) => h('tr', null, r.map((c) => h('td', null, c))))))),
    globals: (redraw) => {
      const list = M.clone(cfg().globals || []);
      const save = () => setCfg('globals', list.filter((x) => x.k || x.v));
      const rows = h('div', { class: 'list', style: 'gap:6px' });
      const drawRows = () => {
        rows.innerHTML = '';
        list.forEach((x, i) => rows.appendChild(h('div', { class: 'row' },
          h('input', { class: 'inp', style: 'width:140px;flex:none', placeholder: '字段名', value: x.k, onInput: (e) => { x.k = e.target.value.replace(/[{}\n]/g, '').trim(); save(); } }),
          h('input', { class: 'inp', placeholder: '内容', value: x.v, onInput: (e) => { x.v = e.target.value; save(); } }),
          iconBtn('trash', '删除这个字段', () => { list.splice(i, 1); save(); drawRows(); }, 'btn-ghost'))));
      };
      drawRows();
      const now = new Date();
      return h('div', { class: 'set-body' },
        setNote('在这里填一次，所有唛头里写 {字段名} 就会自动替换，比如 {公司}、{电话}。和箱规里的字段同名时，以箱规为准。'),
        h('div', { class: 'sec' }, h('div', { class: 'sec-h' }, h('span', { class: 'lbl' }, '全局字段'), h('button', { class: 'btn btn-sm', type: 'button', onClick: () => { list.push({ k: '', v: '' }); drawRows(); } }, ic('plus'), '加字段')), rows),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '日期字段'),
          setNote('唛头里写 {日期}、{年}、{月}、{日}，打印时自动换成当天的日期。'),
          h('label', { class: 'field' }, h('span', { class: 'lbl' }, '{日期} 的格式'),
            h('select', { class: 'inp', onChange: (e) => { setCfg('dateFmt', e.target.value); redraw(); } }, M.DATE_FORMATS.map((f) => h('option', { value: f, selected: cfg().dateFmt === f }, `${f}　→　${M.formatDate(now, f)}`))))));
    },
    edit: (redraw) => h('div', { class: 'set-body' },
      h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '吸附'),
        check('拖动时自动吸附到边缘和中线', () => cfg().snap, (v) => { setCfg('snap', v); redraw(); }),
        setNote(cfg().snap ? '拖动时按住 ⌘ 可以临时不吸附。' : '已关闭吸附；拖动时按住 ⌘ 可以临时吸附。'),
        numInput('吸附距离（屏幕像素）', () => cfg().snapPx, (v) => setCfg('snapPx', Math.max(1, Math.min(30, Math.round(v)))), { step: 1, min: 1, max: 30, scrub: 0.1, icon: 'ndrag' })),
      h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '方向键微调'),
        h('div', { class: 'grid2' },
          numInput('每按一次 mm', () => cfg().nudge, (v) => setCfg('nudge', Math.max(0.1, v)), { step: 0.1, min: 0.1, scrub: 0.02, icon: 'ndrag' }),
          numInput('按住 Shift 时 mm', () => cfg().nudgeBig, (v) => setCfg('nudgeBig', Math.max(0.5, v)), { step: 0.5, min: 0.5, scrub: 0.1, icon: 'ndrag' })))),
    data: () => {
      const info = h('div', { class: 'set-facts' }, setNote('正在读取…'));
      fetch('api/info').then((r) => r.json()).then((d) => {
        info.innerHTML = '';
        const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
        const dbPath = d.dataDir + (DESK && window.cartonly.platform === 'win32' ? '\\db.json' : '/db.json');
        [['数据文件', dbPath], ['大小', kb(d.dbBytes)], ['自动备份', `${d.backups} 份（每天一份最多 60 份、每月一份保留 24 个月、更新前保留 10 份，总量不超过 100 MB）`], ['最后保存', d.updatedAt ? new Date(d.updatedAt).toLocaleString('zh-CN') : '—']].forEach(([a, b]) => info.appendChild(h('div', { class: 'set-fact' }, h('span', { class: 'cap' }, a), h('span', null, b))));
      }).catch(() => { info.innerHTML = ''; info.appendChild(setNote('连不上软路由，读不到数据文件信息。')); });
      const n = (o) => Object.keys(o || {}).length, tr = Store.data.trash || {};
      return h('div', { class: 'set-body' },
        h('div', { class: 'grid3 set-counts' },
          [['箱规', n(Store.data.specs), n(tr.specs)], LocalFiles ? ['自建模板', libraryStarters().filter((x) => x.custom).length, n(tr.starters)] : ['唛头文件', n(Store.data.templates), n(tr.templates)], ['自建模块', Object.values(Store.data.modules || {}).filter((x) => !x.builtinKey).length, Object.values(tr.modules || {}).filter((x) => !x.builtinKey).length]].map(([t, a, b]) =>
            h('div', null, h('div', { class: 'cap' }, t), h('div', { class: 'fact-v' }, a), h('div', { class: 'cap' }, `回收站 ${b}`)))),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '保存位置'), info),
        h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '备份'),
          setNote(LocalFiles ? '应用数据备份包含箱规、模板、模块和设置。唛头保存在你选的文件夹里，可直接复制 .cartonly 文件备份。'
            : '导出的文件包含全部箱规、唛头、模块和设置。建议每个月导出一次存到电脑或网盘。'),
          h('div', { class: 'row' },
            h('button', { class: 'btn', type: 'button', onClick: exportBackup }, '导出备份'),
            h('button', { class: 'btn', type: 'button', onClick: () => $('#import-input').click() }, '导入备份'))),
        DESK
          ? h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '保存状态'),
            h('span', { class: 'cap' }, Store.online ? (Store.pending.length ? '正在保存' : '已保存到本机') : '等待重试'))
          : h('div', { class: 'sec' }, h('span', { class: 'lbl' }, '同步状态'),
            setNote(Store.online ? (Store.pending.length ? `已连接软路由，还有 ${Store.pending.length} 项正在同步。` : '已连接软路由，所有修改都已保存。') : `连不上软路由，${Store.pending.length} 项修改暂存在这台电脑上，连上后自动同步。`)));
    },
    keys: () => h('div', { class: 'set-body' },
      h('table', { class: 'set-table' },
        [['V / H', '选择 / 抓手（按住空格临时拖动画布）'], ['T / R / O / L / ⇧L', '文字 / 矩形 / 椭圆 / 直线 / 箭头：点一下放默认大小，拖动拉出大小（Shift 等比 / 45°）'], ['B / Q / ⇧⌘K', 'EAN-13 条码 / 二维码 / 放图片'], ['⌘K', '快速操作：搜命令、字段、模块、箱规、文件'], ['右键', '画板上的常用操作'], ['⌥⌘C / ⌥⌘V', '复制样式 / 粘贴样式'], ['Tab / ⇧Tab', '按图层顺序选下一个 / 上一个元素'], ['⇧2', '缩放到所选画板或元素'], ['⇧R', '显示 / 隐藏标尺；从标尺往画布拖出参考线，拖回标尺删除，双击参考线输入位置'], ['双击文字', '直接在画板上改文字；选中几个字可单独改样式'], ['Shift + 点击', '多选'], ['在空白处拖动', '框选'], ['Alt + 拖动画板标题或元素', '复制一份'], ['⌥ / Alt + 拖把手', '以中心为基准对称缩放'], ['Shift + 拖把手', '保持比例'], ['K', '等比缩放（字号、线宽一起变），再按 K 或 Esc 退出'], ['⌘ + 拖动', '临时关闭 / 打开吸附'], ['方向键 / Shift + 方向键', '微调位置'], ['⌘Z / ⇧⌘Z', '撤销 / 重做'], ['⌘C / ⌘X / ⌘V / ⌘D', '复制 / 剪切 / 粘贴 / 复制一份（画板或元素）'], ['F2', '重命名选中的画板'], ['⌘G / ⇧⌘G', '编组 / 取消编组'], ['双击组 / ⌘ + 点击', '选中组里的单个元素（Esc 回到整组）'], ['⌘A', '全选'], ['Delete', '删除选中的画板或元素'], ['⌘] / ⌘[', '上移 / 下移一层（加 Shift 置顶 / 置底）'], ['⌘+ / ⌘- / ⇧1', '放大 / 缩小 / 适合窗口'], ['⌘S', '保存唛头'], ['⇧⌘S', '另存为新文件'], ['按住 ⌥', '选中元素后指向别的元素，显示间距'], ['双击图片 / Enter', '裁切图片'], ['⌘V', '粘贴图片（剪贴板里有图片时）'], ['⌘P', '排版打印'], ['⌘,', '打开设置'], ['Enter', '编辑选中的文字'], ['Esc', '结束编辑 / 取消选中']]
          .map(([k, d]) => h('tr', null, h('td', null, h('kbd', null, k)), h('td', null, d)))),
      setNote('数值输入框左边的小图标都可以按住左右拖动调节；按住 Shift 快，按住 ⌥ 细。')),
    about: () => h('div', { class: 'set-body' },
      h('div', { class: 'set-facts' },
        [['程序', 'Cartonly · 唛头设计与打印'], ['版本', APP_VERSION], ['运行方式', DESK ? (window.cartonly.platform === 'win32' ? 'Windows 桌面版' : '桌面版') : '软路由 Docker 容器 carton-mark'], ['离线可用', '字体、条码、二维码组件都已打包，不需要外网']].map(([a, b]) => h('div', { class: 'set-fact' }, h('span', { class: 'cap' }, a), h('span', null, b)))),
      setNote('二维码使用开源库 qrcode-generator（MIT 许可，作者 Kazuhiko Arase）。字体来自 Google Fonts（SIL 开放字体许可）：Roboto Flex、Archivo、Oswald、Inter、思源黑体。')),
  };

  // ---------------- 模式 ----------------
  function setMode(m) {
    if (m === 'layout' && moduleBlocked()) { document.querySelectorAll('#mode-seg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === 'design')); return; }
    finishTableCellEdit();
    if (S.editingId) endEdit();
    cancelCanvasPointerDrag();
    const tab = captureActiveTab();
    S.mode = m;
    syncModeView();
    if (m === 'layout') { renderToolbar(); renderLeft(); renderDock(); renderRight(); renderStatus(); fitSheet(); }
    else {
      renderAll();
      if (S.autoFit) fitZoom(false);
      else if (tab?.camera) restoreCanvasCamera(tab.camera);
    }
    savePrefs();
  }
  function syncModeView() {
    const m = S.mode;
    $('#app').classList.toggle('print-workspace', m === 'layout');
    $('#inspector').setAttribute('aria-label', m === 'layout' ? '排版设置' : '属性');
    drawRulers();
    document.querySelectorAll('#mode-seg button').forEach((b) => {
      const selected = b.dataset.mode === m;
      b.classList.toggle('on', selected);
      b.setAttribute('aria-checked', String(selected));
      b.tabIndex = selected ? 0 : -1;
    });
    $('#stage-inner').classList.toggle('hidden', m !== 'design');
    $('#sheets').classList.toggle('hidden', m !== 'layout');
  }

  // ---------------- 当前文件的唛头画板 ----------------
  function switchBoard(i, reveal = true) {
    const board = S.doc.boards[i];
    if (!board) return;
    if (i === S.doc._bi) { if (reveal) revealBoard(board); return; }
    if (S.editingId) endEdit();
    S.cropId = null; S.sel = []; S.enteredGroup = null; S.hoverId = null; S.lastDown = null; S.tcell = null;
    S.doc._bi = i;
    if (reveal) S.collapsedBoards.delete(board.id);
    renderAll();
    if (reveal) revealBoard(board);
    savePrefs();
  }
  function nextBoardName() {
    const used = new Set(S.doc.boards.map((b) => b.name));
    for (const n of ['侧唛', '正唛', '侧唛 2', '顶唛']) if (!used.has(n)) return n;
    let i = S.doc.boards.length + 1; while (used.has(`唛头 ${i}`)) i++; return `唛头 ${i}`;
  }
  function nextBoardPosition(board, beside = curBoard(S.doc)) {
    let x = beside.position.x + beside.mark.w + BOARD_GAP;
    const y = beside.position.y;
    const neighbours = S.doc.boards.filter((b) => b.position.y < y + board.mark.h + BOARD_GAP && b.position.y + b.mark.h + BOARD_GAP > y);
    neighbours.sort((a, b) => a.position.x - b.position.x).forEach((b) => {
      if (b.position.x < x + board.mark.w + BOARD_GAP && b.position.x + b.mark.w + BOARD_GAP > x) x = b.position.x + b.mark.w + BOARD_GAP;
    });
    return { x: M.r2(x), y };
  }
  function addBoard(kind) {
    if (S.editingId) endEdit();
    const cur = curBoard(S.doc);
    const nb = kind === 'copy' ? M.clone(cur) : { mark: M.clone(cur.mark), els: [] };
    nb.id = 'b' + M.uid();
    nb.position = nextBoardPosition(nb, cur);
    const base = kind === 'copy' ? cur.name + ' 副本' : nextBoardName();
    nb.name = base;
    for (let i = 2; S.doc.boards.some((board) => board.name === nb.name); i++) nb.name = base + ' ' + i;
    nb.els.forEach((e) => { e.id = M.uid(); });
    regroup(nb.els, true);
    S.doc.boards.splice((S.doc._bi || 0) + 1, 0, nb);
    S.doc._bi = (S.doc._bi || 0) + 1; S.sel = []; S.cropId = null;
    S.leftTab = 'layers';
    checkpoint(); renderAll();
    if (S.doc.boards.length <= 3) fitZoom(); else revealBoard(nb);
    savePrefs();
    toast(kind === 'copy' ? '已复制画板' : '已添加画板“' + nb.name + '”');
  }
  // 把另一个已保存文件里的唛头整个加进来（带上它自己的箱规），方便几种唛头一起排版打印
  function importBoardsFrom(anchor) {
    const sources = new Map((LocalFiles ? [] : Object.values(Store.data.templates)).map((doc) => [doc.id, doc]));
    files.forEach((tab) => sources.set(tab.id, tab.doc));
    sources.delete(S.doc.id);
    if (!sources.size && !LocalFiles) { toast('还没有其他文件。'); return; }
    const choices = [...sources.values()].sort((a, b) => (HOME.recent[b.id] || b.updatedAt || 0) - (HOME.recent[a.id] || a.updatedAt || 0));
    const actions = choices.map((doc) => [fileName(doc) + '（' + docBoards(doc).length + ' 张）', () => insertBoards(doc)]);
    if (LocalFiles) actions.unshift(['从电脑选择…', async () => {
      try {
        const [path] = await LocalFiles.choose(localDirectory(), false);
        if (!path) return;
        const { project, doc } = await readNativeFile(path);
        if (activeTab()?.project?.key === project.key) { toast('请选择其他文件。'); return; }
        insertBoards(tabForProject(project.path)?.doc || doc);
      } catch { toast('无法读取所选唛头文件。'); }
    }]);
    popMenu(anchor, actions);
    function insertBoards(t) {
      if (S.editingId) endEdit();
      const src = M.clone(docBoards(t)), multi = src.length > 1;
      const sid = t.data?.specId || files.get(t.id)?.view.specId || null, sp = t.data ? t.data.spec : sid && Store.data.specs[sid];
      const used = new Set(S.doc.boards.map((b) => b.name));
      src.forEach((b) => {
        b.id = 'b' + M.uid(); b.els = b.els || []; b.els.forEach((e) => { e.id = M.uid(); }); regroup(b.els, true);
        if (!b.data) b.data = { specId: sid, spec: sp ? M.clone(sp) : null };
        let nm = multi ? `${t.name || '唛头'} · ${b.name}` : (t.name || b.name || '唛头'), k = 2; const base = nm; while (used.has(nm)) nm = `${base} ${k++}`;
        b.name = nm; used.add(nm); delete b.copies;
        if (!b.mark) b.mark = { w: 100, h: 70 };
        b.position = nextBoardPosition(b, S.doc.boards.at(-1));
        S.doc.boards.push(b);
      });
      S.doc._bi = S.doc.boards.length - src.length; S.sel = []; S.cropId = null;
      checkpoint(); renderAll();
      if (S.doc.boards.length <= 3) fitZoom(); else revealBoard(curBoard(S.doc));
      savePrefs();
      toast(`已加入 ${src.length} 张唛头，带着原来的箱规。到“排版打印”里设置各印几张，一次印出来。`);
    }
  }
  function renameBoard(i) {
    const b = S.doc.boards[i];
    nameForm('重命名画板', '画板名称', b.name, (name) => {
      b.name = name; checkpoint(); renderCanvas(); renderLeftIfLayers(); renderStatus();
    });
  }
  function deleteBoard(i) {
    if (S.doc.boards.length < 2) { toast('至少要留一张唛头。'); return; }
    const b = S.doc.boards[i];
    if (b.els.length && !confirm(`删除“${b.name}”这张唛头和上面的 ${b.els.length} 个元素？可以用 ⌘Z 撤销。`)) return;
    if (S.editingId) endEdit();
    S.doc.boards.splice(i, 1);
    S.doc._bi = Math.max(0, Math.min(S.doc.boards.length - 1, (S.doc._bi || 0) > i ? S.doc._bi - 1 : Math.min(S.doc._bi, S.doc.boards.length - 1)));
    S.sel = []; S.cropId = null;
    S.collapsedBoards.delete(b.id);
    checkpoint(); renderAll(); revealBoard(curBoard(S.doc)); savePrefs();
  }
  function moveBoard(i, dir) {
    moveBoardTo(i, i + dir);
  }
  function moveBoardTo(from, to) {
    const boards = S.doc.boards;
    if (from === to || from < 0 || from >= boards.length || to < 0 || to >= boards.length) return;
    if (S.editingId) endEdit();
    const active = curBoard(S.doc);
    const [board] = boards.splice(from, 1);
    boards.splice(to, 0, board);
    S.doc._bi = boards.indexOf(active);
    checkpoint(); renderCanvas(); renderLeftIfLayers();
  }
  function boardMenu(anchor, i) {
    const n = S.doc.boards.length;
    popMenu(anchor, [
      ['改名', () => renameBoard(i)],
      [S.doc.boards[i].data ? `箱规：${specName(boardSpec(S.doc.boards[i]))}…` : '单独选一个箱规…', () => boardSpecMenu(anchor, S.doc.boards[i])],
      ['复制这张唛头', () => { switchBoard(i); addBoard('copy'); }],
      i > 0 ? ['往前移', () => moveBoard(i, -1)] : null,
      i < n - 1 ? ['往后移', () => moveBoard(i, 1)] : null,
      n > 1 ? ['删除这张唛头', () => deleteBoard(i), 'danger'] : null,
    ]);
  }
  // 小下拉菜单：点外面或按 Esc 关闭
  function popMenu(anchor, items, { className = '', placement, horizontal = false } = {}) {
    document.querySelectorAll('.pop-menu').forEach((x) => x.remove());
    const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y - 4 };
    // 菜单项：[文字, 函数, class, 不可用]；文字里用 \t 分开快捷键；'-' 是分隔线
    const m = h('div', { class: `pop-menu ${className}`, role: 'menu', 'aria-orientation': horizontal ? 'horizontal' : null, style: `left:${Math.round(r.left)}px;top:${Math.round(r.bottom + 4)}px` },
      items.filter(Boolean).map((it) => {
        if (it === '-') return h('div', { class: 'pm-sep', role: 'separator' });
        const [t, fn, cls, off, visual] = it, [lb, kb] = String(t).split('\t');
        return h('button', {
          type: 'button', role: 'menuitem', class: (cls || '') + (kb ? ' has-kbd' : ''), disabled: !!off,
          title: visual?.iconOnly ? lb : null, 'aria-label': visual?.iconOnly ? lb : null,
          'aria-current': visual?.current ? 'true' : null, onClick: () => { close(); fn(); },
        }, visual?.content, visual?.iconOnly ? null : h('span', null, lb),
        visual?.detail ? h('span', { class: 'pm-detail' }, visual.detail) : null, kb ? h('kbd', null, kb) : null);
      }));
    // 连续的分隔线、开头结尾的分隔线去掉
    [...m.children].forEach((c, i, a) => { if (c.classList.contains('pm-sep') && (i === 0 || i === a.length - 1 || (a[i + 1] && a[i + 1].classList.contains('pm-sep')))) c.remove(); });
    const host = anchor.closest?.('dialog[open]') || document.body;
    const close = () => {
      m.remove(); host.removeEventListener('close', close);
      document.removeEventListener('pointerdown', out, true); document.removeEventListener('keydown', esc, true);
    };
    const out = (e) => { if (!m.contains(e.target)) close(); };
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault(); e.stopPropagation(); close();
      anchor.focus?.({ preventScroll: true });
    };
    host.appendChild(m);
    if (host !== document.body) host.addEventListener('close', close, { once: true });
    const mr = m.getBoundingClientRect();
    const margin = 8;
    if (placement) {
      const gap = 6;
      const left = r.left - gap - mr.width;
      const above = r.top - gap - mr.height;
      const x = placement === 'left' ? (left >= margin ? left : r.right + gap) : (r.left + r.right - mr.width) / 2;
      const y = placement === 'above' ? (above >= margin ? above : r.bottom + gap) : (r.top + r.bottom - mr.height) / 2;
      m.style.left = Math.max(margin, Math.min(Math.round(x), innerWidth - margin - mr.width)) + 'px';
      m.style.top = Math.max(margin, Math.min(Math.round(y), innerHeight - margin - mr.height)) + 'px';
    } else {
      if (mr.right > innerWidth - margin) {
        m.style.left = Math.max(margin, (horizontal ? r.right : innerWidth - margin) - mr.width) + 'px';
      }
      if (mr.bottom > innerHeight - margin) {
        // 按钮下方放不下：按钮的菜单往上弹；右键菜单只往上挪到刚好放得下
        const up = r.top - 4 - mr.height;
        m.style.top = Math.max(margin, anchor.getBoundingClientRect && up >= margin ? up : innerHeight - margin - mr.height) + 'px';
      }
    }
    setTimeout(() => { document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', esc, true); }, 0);
    const f = m.querySelector('button:not(:disabled)'); if (f) f.focus();
    m.addEventListener('keydown', (e) => {
      if ((placement || horizontal) && ['Enter', ' ', 'Delete', 'Backspace'].includes(e.key)) { e.stopPropagation(); return; }
      const forward = e.key === 'ArrowDown' || (horizontal && e.key === 'ArrowRight');
      const backward = e.key === 'ArrowUp' || (horizontal && e.key === 'ArrowLeft');
      if (!forward && !backward) return;
      e.preventDefault(); e.stopPropagation();
      const bs = [...m.querySelectorAll('button:not(:disabled)')], i = bs.indexOf(document.activeElement);
      const n = bs[(i + (forward ? 1 : -1) + bs.length) % bs.length]; if (n) n.focus();
    });
  }
  function renderAll() {
    if (S.doc && Store.data) renderSpecSelect();
    renderModBanner(); renderToolbar(); renderDock(); renderCanvas(); renderRight(); renderLeft(); renderSheets(); renderSaveState(); renderStatus();
    if (S.home) renderHome();
  }

  // ---------------- 顶栏与快捷键 ----------------
  document.querySelectorAll('#mode-seg button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('#layout-jump').addEventListener('click', (event) => {
    const target = document.getElementById(event.target.closest('button')?.dataset.printSection);
    if (!target) return;
    const panel = $('#right-body');
    panel.scrollTop = target.id === 'print-quantity' ? 0 : panel.scrollTop + target.getBoundingClientRect().top - panel.getBoundingClientRect().top - 10;
    target.focus({ preventScroll: true });
  });

  $('#spec-select').addEventListener('change', (e) => setSpec(e.target.value || null));
  $('#btn-save').addEventListener('click', saveDoc);
  $('#btn-home').prepend(ic('home'));
  $('#btn-home').addEventListener('click', () => showHome());
  $('#btn-new-tab').appendChild(ic('plus'));
  $('#btn-new-tab').addEventListener('click', () => { if (S.doc) openNewModal(); });
  function focusFileTab(id) {
    activateTab(id);
    [...$('#file-tabs').querySelectorAll('[data-file-tab]')].find((tab) => tab.dataset.fileTab === id)?.focus();
  }
  $('#file-tabs').addEventListener('keydown', (e) => {
    const id = e.target.dataset.fileTab;
    const ids = [...files.keys()], i = ids.indexOf(id);
    if (i < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : (i + (e.key === 'ArrowLeft' ? -1 : 1) + ids.length) % ids.length;
    focusFileTab(ids[next]);
  });
  $('#file-tabs').addEventListener('wheel', (e) => {
    const list = e.currentTarget;
    if (e.deltaX || !e.deltaY || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
  $('#home-new').prepend(ic('plus'));
  $('#home-new').addEventListener('click', () => { if (S.doc) openNewModal(); });
  $('#home-blank').prepend(ic('document'));
  $('#home-blank').addEventListener('click', () => { if (S.doc) startFromTemplate(M.STARTERS.find((starter) => starter.blank)); });
  $('#home-open').prepend(ic('nfile'));
  $('#home-open').addEventListener('click', () => { if (S.doc) chooseProject(); });
  $('#home-search').addEventListener('input', (e) => { HOME.query = e.target.value; renderHomeFiles(); });
  $('#home-sort').addEventListener('change', (e) => { HOME.sort = e.target.value; renderHomeFiles(); });
  $('#home-layout-toggle').addEventListener('click', () => {
    localLibrary.recentView = localLibrary.recentView === 'cards' ? 'list' : 'cards';
    persistLocalLibrary(); renderLocalHomeFiles();
  });
  $('#btn-filemenu').addEventListener('click', (e) => popMenu(e.currentTarget, [
    ['新建唛头…', () => openNewModal()],
    ['打开文件…', chooseProject],
    LocalFiles ? ['最近文件', () => showHome('recent')] : ['浏览文件库', () => showHome('all')],
    '-',
    ['保存（⌘S）', saveDoc],
    [LocalFiles ? '另存为…（⇧⌘S）' : '另存为新文件（⇧⌘S）', saveAs],
    LocalFiles && activeTab()?.project
      ? ['在资源管理器中显示', () => revealLocal(activeTab().project)]
      : ['重命名', () => { const f = $('#file-name'); f.focus(); f.select(); }],
    ...(!LocalFiles ? [['导出唛头文件…', () => exportProject()]] : []),
    ['导出客户确认稿…', openApprovalModal],
    ['导出备份', exportBackup],
  ]));
  const settingsButton = $('#btn-settings');
  settingsButton.appendChild(ic('settings'));
  settingsButton.addEventListener('click', () => openSettings());
  $('#btn-print').addEventListener('click', () => { setMode('layout'); $('#mode-seg [aria-checked="true"]')?.focus(); });
  // 磁盘文件用实际文件名；未保存的文档可预填第一次保存时的名字。
  $('#file-name').addEventListener('input', (e) => {
    if (!S.hasFile || S.moduleEdit || activeTab()?.project) return;
    S.doc.name = e.target.value.trim() || UNTITLED;
    checkpointSoon();
  });
  $('#file-name').addEventListener('change', async (e) => {
    if (activeTab()?.project) { e.target.value = activeTab().project.name; return; }
    const name = e.target.value.trim() || UNTITLED, t = LocalFiles ? null : Store.data.templates[S.doc.id];
    if (t && !S.moduleEdit && t.name !== name) await updateFileMeta(t, { name });
    else { S.doc.name = name; checkpoint(); }
  });
  $('#file-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (S.home) return;
      if (S.mode === 'layout') fitSheet();
      else if (S.autoFit && !S.drag && !S.editingId && !S.tableEdit) fitZoom(false);
      else renderCanvas();
    });
  });
  let closeWorkspaceApproved = false;
  window.addEventListener('beforeunload', (e) => {
    if (closeWorkspaceApproved) return;
    if (!S.moduleEdit) finishCurrentTab();
    if (S.moduleEdit || (!keepDraft() && [...files.values()].some((tab) => tab.draftText))) { e.preventDefault(); e.returnValue = ''; }
  });

  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    const mod = e.metaKey || e.ctrlKey;
    const option = t.closest?.('.seg > button[role="radio"], #left-tabs > button[role="tab"]');
    if (option && !mod && !e.altKey && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
      const group = option.parentElement;
      const options = [...group.querySelectorAll('button[role]:enabled')];
      const index = options.indexOf(option), previous = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
      const next = e.key === 'Home' ? options[0] : e.key === 'End' ? options.at(-1)
        : options[(index + (previous ? -1 : 1) + options.length) % options.length];
      e.preventDefault();
      next.focus();
      next.click();
      if (group.id === 'mode-seg') group.querySelector('[aria-checked="true"]')?.focus();
      return;
    }
    if ($('#print-preview')?.open) {
      if (mod && e.key.toLowerCase() === 'p') e.preventDefault();
      return;
    }
    if ($('#file-switch-dialog')?.open) return;
    if ($('#modal').open) return;
    if (S.doc && mod && ['n', 'o'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (e.key.toLowerCase() === 'n') openNewModal(); else chooseProject();
      return;
    }
    if (S.home) {
      if (mod && ['p', 's'].includes(e.key.toLowerCase())) e.preventDefault();
      return;
    }
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); if (e.shiftKey) saveAs(); else saveDoc(); return; }
    if (mod && e.key === ',') { e.preventDefault(); openSettings(); return; }
    if (mod && !e.shiftKey && (e.key.toLowerCase() === 'k' || e.key === '/')) { e.preventDefault(); if (document.querySelector('.palette-back')) document.querySelector('.palette-back').remove(); else openPalette(); return; }
    if (mod && e.key === "'" && S.mode === 'design') { e.preventDefault(); setGrid({ on: !Grid.on }); return; }
    if (mod && e.key.toLowerCase() === 'p') { e.preventDefault(); doPrint(); return; }
    if (typing || S.mode !== 'design') return;
    const k = e.key;
    if (t.closest?.('button.table-handle') && ['Tab', 'Enter', ' '].includes(k)) return;
    if (k === 'Escape' && cancelCanvasPointerDrag()) { e.preventDefault(); return; }
    if (mod && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && k.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (mod && e.altKey && (k.toLowerCase() === 'c' || e.code === 'KeyC')) { e.preventDefault(); copyStyle(); return; }
    if (mod && e.altKey && (k.toLowerCase() === 'v' || e.code === 'KeyV')) { e.preventDefault(); pasteStyle(); return; }
    if (mod && k.toLowerCase() === 'c') { e.preventDefault(); copySel(); return; }
    if (mod && k.toLowerCase() === 'x') { e.preventDefault(); copySel(); deleteSel(); return; }
    // ⌘V 先等浏览器的粘贴事件：剪贴板里有图片就放图片，没有就粘贴复制的元素
    if (mod && k.toLowerCase() === 'v') { clearTimeout(pasteT); pasteT = setTimeout(paste, 120); return; }
    if (mod && k.toLowerCase() === 'd') { e.preventDefault(); duplicateSel(3); return; }
    if (mod && k.toLowerCase() === 'g') { e.preventDefault(); e.shiftKey ? ungroupSel() : groupSel(); return; }
    if (mod && k.toLowerCase() === 'a') { e.preventDefault(); S.sel = S.doc.els.filter((x) => !x.locked && !x.hidden).map((x) => x.id); renderOverlay(); renderRight(); renderLeftIfLayers(); return; }
    if (mod && k === ']') { e.preventDefault(); reorder(e.shiftKey ? 2 : 1); return; }
    if (mod && k === '[') { e.preventDefault(); reorder(e.shiftKey ? -2 : -1); return; }
    if (mod && (k === '=' || k === '+')) { e.preventDefault(); setZoom(S.zoom * 1.25); return; }
    if (mod && k === '-') { e.preventDefault(); setZoom(S.zoom / 1.25); return; }
    if (mod && k === '0') { e.preventDefault(); setZoom(PXMM); return; }
    if (e.shiftKey && (k === '!' || k === '1')) { e.preventDefault(); fitZoom(); return; }
    if (e.shiftKey && (k === '@' || k === '2' || e.code === 'Digit2') && !mod) { e.preventDefault(); zoomToSel(); return; }
    if (k === 'Tab' && !mod && stage.contains(t)) { e.preventDefault(); cycleSel(e.shiftKey ? -1 : 1); return; }
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); if (!S.tcell?.axis) deleteSel(); return; }
    if (!mod && (k === 'k' || k === 'K')) { e.preventDefault(); setScaleMode(!S.scaleMode); return; }
    if (!mod && (k === 'v' || k === 'V')) { setScaleMode(false); setTool('select'); return; }
    if (k === ' ' && !e.repeat) { e.preventDefault(); S.spaceDown = true; stage.classList.add('tool-hand'); return; }
    if (k === ' ') { e.preventDefault(); return; }
    if (!mod && e.shiftKey && k.toLowerCase() === 'r') { e.preventDefault(); setGrid({ rulers: Grid.rulers === false }); return; }
    const TK = { h: 'hand', t: 'text', r: 'rect', o: 'ellipse', b: 'ean', q: 'qr' };
    if (!mod && !e.altKey && TK[k.toLowerCase()] && !(k.toLowerCase() === 'l')) { e.preventDefault(); setTool(TK[k.toLowerCase()]); return; }
    if (!mod && !e.altKey && k.toLowerCase() === 'l') { e.preventDefault(); setTool(e.shiftKey ? 'arrow' : 'line'); return; }
    if (mod && e.shiftKey && k.toLowerCase() === 'k') { e.preventDefault(); pickImage(); return; }
    if (k === 'Escape' && S.tool && S.tool !== 'select') { setTool('select'); return; }
    if (S.cropId && (k === 'Escape' || k === 'Enter')) { e.preventDefault(); exitCrop(); return; }
    if (S.cropId && (k === 'Delete' || k === 'Backspace')) { e.preventDefault(); return; }
    if (k === 'Escape' && S.scaleMode) { setScaleMode(false); return; }
    if (k === 'Escape' && S.tcell) {
      S.tcell = null; renderRight(); renderOverlay(); return;
    }
    if (k === 'Escape' && S.enteredGroup) {
      // 在组里时 Esc：先回到选中整组
      const g = S.enteredGroup; S.enteredGroup = null;
      S.sel = S.sel.length ? groupMembers(g).filter(pickable).map((x) => x.id) : [];
      renderOverlay(); renderRight(); renderLeftIfLayers(); return;
    }
    if (k === 'Escape') { S.sel = []; renderOverlay(); renderRight(); renderLeftIfLayers(); return; }
    if (k === 'Enter' && S.sel.length === 1) {
      const el = getEl(S.sel[0]);
      if (el && el.type === 'text') { e.preventDefault(); startEdit(el); }
      else if (el && el.type === 'image' && el.src) { e.preventDefault(); enterCrop(el); }
      else if (el?.type === 'table' && !el.locked) { e.preventDefault(); editTableCell(el, tcellOf(el).g); }
      return;
    }
    const step = e.shiftKey ? (+cfg().nudgeBig || 5) : (+cfg().nudge || 0.5);
    if (k === 'ArrowLeft') { e.preventDefault(); nudge(-step, 0); }
    if (k === 'ArrowRight') { e.preventDefault(); nudge(step, 0); }
    if (k === 'ArrowUp') { e.preventDefault(); nudge(0, -step); }
    if (k === 'ArrowDown') { e.preventDefault(); nudge(0, step); }
  });
  document.addEventListener('keyup', (e) => {
    if (e.key.startsWith('Arrow')) checkpoint();
    if (e.key === ' ' && S.spaceDown) { S.spaceDown = false; if (S.tool !== 'hand') stage.classList.remove('tool-hand'); }
  });
  window.addEventListener('blur', () => { if (S.spaceDown) { S.spaceDown = false; if (S.tool !== 'hand') stage.classList.remove('tool-hand'); } });
  let pasteT = 0;
  document.addEventListener('paste', (e) => {
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (S.home || typing || S.mode !== 'design' || $('#modal').open) { clearTimeout(pasteT); return; }
    const files = Array.from((e.clipboardData && e.clipboardData.files) || []).filter((f) => isRaster(f) || isSvgFile(f));
    if (!files.length) return; // 没有图片：交给上面的定时器粘贴元素
    e.preventDefault(); clearTimeout(pasteT);
    const one = S.sel.length === 1 && getEl(S.sel[0]);
    // 选着一张图片时粘贴：替换这张图片
    importImageFiles(files, null, one && one.type === 'image' ? one : null);
  });
  // 图片拖到画板以外：不要让浏览器把图片直接打开
  window.addEventListener('dragover', (e) => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); });
  window.addEventListener('drop', (e) => {
    const dropped = [...(e.dataTransfer?.files || [])];
    if (!dropped.length) return;
    e.preventDefault();
    const projects = LocalFiles && dropped.filter((file) => /\.cartonly$/i.test(file.name)).map(LocalFiles.pathForFile).filter(Boolean);
    if (projects?.length) { void openNativeFiles(projects); return; }
    if (S.home) return;
    if (S.mode === 'design') importImageFiles(dropped, null, null);
    else toast('切到“设计”再把图片拖到画板上。');
  });

  // ---------------- 启动 ----------------
  function readDocument(text) {
    try {
      const doc = JSON.parse(text || 'null');
      return doc?.id && (doc.els || doc.boards) ? doc : null;
    } catch (e) { return null; }
  }

  function restoreFileTab(doc, saved, state) {
    if (saved && !doc.data && saved.data) doc.data = M.clone(saved.data);
    if (saved && Object.hasOwn(saved, 'folderId')) doc.folderId = saved.folderId;
    const tab = makeFileTab(doc, '', state);
    if (saved) {
      const baseline = prepareDoc(M.clone(saved));
      if (Object.hasOwn(doc, 'updatedAt')) baseline.updatedAt = doc.updatedAt;
      else delete baseline.updatedAt;
      tab.savedSnap = JSON.stringify(baseline);
    }
    files.set(tab.id, tab);
    persistDraft(tab, tab.lastSnap);
  }

  async function restoreFileTabs() {
    const session = workspaceStore.readSession();
    if (LocalFiles) {
      const states = Array.isArray(session?.tabs) ? session.tabs : [];
      const restored = await Promise.all(states.map(async (state) => {
        const draft = state.draft ? readDocument(await workspaceStore.readDraft(state.id)) : null;
        const disk = state.project ? await readNativeFile(state.project.path).catch(() => null) : null;
        if (disk) disk.doc.id = state.id;
        const doc = draft?.id === state.id ? draft : disk?.doc;
        const project = draft ? state.project : disk?.project;
        return { state: { ...state, project }, doc, saved: disk?.doc };
      }));
      restored.forEach(({state, doc, saved}) => { if (doc && !files.has(doc.id)) restoreFileTab(doc, saved, state); });
      return files.get(session?.active) || files.values().next().value;
    }
    if (Array.isArray(session?.tabs)) {
      const restored = await Promise.all(session.tabs.map(async (state) => {
        if (!state?.id || Store.data.trash.templates[state.id]) return null;
        const saved = Store.data.templates[state.id];
        const draft = state.draft ? readDocument(await workspaceStore.readDraft(state.id)) : null;
        return { state, saved, doc: draft?.id === state.id ? draft : saved && M.clone(saved) };
      }));
      restored.forEach((entry) => { if (entry?.doc && !files.has(entry.doc.id)) restoreFileTab(entry.doc, entry.saved, entry.state); });
      return files.get(session.active) || files.values().next().value;
    }
    // 旧版只有一个草稿和一个活动文件，沿用原来的恢复顺序。
    let draft;
    try { draft = readDocument(localStorage.getItem('cm.draft')); } catch (e) {}
    const existing = Store.data.templates[prefs.docId];
    if (draft && !Store.data.trash.templates[draft.id] && (draft.id === prefs.docId || !existing || !Store.data.templates[draft.id])) {
      restoreFileTab(draft, Store.data.templates[draft.id], { specId: prefs.specId });
    } else if (existing) restoreFileTab(M.clone(existing), existing, { specId: prefs.specId });
    return files.values().next().value;
  }

  async function requestWorkspaceClose() {
    if (moduleBlocked() || S.closingFile) { LocalFiles.closeResult(false); return; }
    S.closingFile = true;
    const discarded = [];
    try {
      finishCurrentTab();
      for (const tab of files.values()) {
        if (tab.saveJob) await tab.saveJob;
        if (!tab.draftText) continue;
        const answer = await confirmFileSwitch(tab);
        if (answer === 'discard') discarded.push(tab);
        else if (answer !== 'save' || !await saveFileTab(tab)) return;
      }
      for (const tab of discarded) {
        tab.draftText = '';
        tab.draftRevision = (tab.draftRevision || 0) + 1;
        const write = workspaceStore.writeDraft(tab.id, '');
        void write.done.then((ok) => { if (ok) workspaceStore.clearMirror(tab.id); });
      }
      persistWorkspace();
      closeWorkspaceApproved = true;
    } finally {
      S.closingFile = false;
      LocalFiles.closeResult(closeWorkspaceApproved);
    }
  }

  (async function init() {
    await Store.load();
    applyCfg();
    const tab = await restoreFileTabs();
    if (tab) useFileTab(tab); else showNoFile();
    savePrefs();
    if (document.fonts) document.fonts.ready.then(() => { modCache = null; renderAll(); });
    renderAll();
    if (LocalFiles) {
      const openPending = async () => openNativeFiles(await LocalFiles.pending());
      LocalFiles.onAvailable(() => { void openPending(); });
      LocalFiles.onClose(() => { void requestWorkspaceClose(); });
      window.addEventListener('focus', () => { if (S.home && homeFolder()) void refreshLocalFolder(); });
      await openPending();
    }
  })();
})();
