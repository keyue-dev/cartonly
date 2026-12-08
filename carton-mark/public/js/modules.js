// 模块库：点一下或拖进唛头，插入后都是可自由编辑的普通元素
(function () {
  'use strict';
  const M = window.M;

  // 新文字的默认样式：内置值 ← 设置里的默认值 ← 模块自己指定的值
  M.textDefaults = {};
  const T = (text, o) => Object.assign({ type: 'text', x: 0, y: 0, w: 40, h: 8, rot: 0, text, font: 'roboto', fs: 16, weight: 700, wdth: 100, lh: 1.15, ls: 0, align: 'left', autoW: true, vertical: false, color: '#000' }, M.textDefaults || {}, o || {});
  const S = (type, o) => Object.assign({ type, x: 0, y: 0, w: 30, h: 20, rot: 0, sw: 0.5, fill: false, r: 0 }, o || {});

  M.newText = T;
  M.newShape = S;

  const line = (title, text, o) => ({ title, cat: 'field', line: text, font: o && o.font, make: () => [T(text, o)] });

  M.MODULES = [
    // 字段行：内容会从当前箱规自动填入
    line('ITEM NO.', 'ITEM NO.: {货号}'),
    line('QTY', 'QTY: {数量} PCS'),
    line('PCS/CTN', 'PCS/CTN: {数量} PCS'),
    line('MEAS', 'MEAS.: {尺寸} CM'),
    line('N.W', 'N.W.: {净重} KGS'),
    line('G.W', 'G.W.: {毛重} KGS'),
    line('G.W./N.W.', 'G.W./N.W.: {毛重}/{净重} KGS'),
    line('C/NO. 流水号', 'C/NO.: {序号}'),
    line('CTN 第几箱', 'CTN NO.: {序号}/{总数}'),
    line('COLOR', 'COLOR: {颜色}'),
    line('品名', '{品名}'),
    line('MADE IN CHINA', 'MADE IN CHINA'),
    line('中国制造', '中国制造', { font: 'notosc' }),

    // 组合块
    { title: '外箱信息（左对齐）', cat: 'block', make: () => [T('ITEM NO.: {货号}\nCOLOR: {颜色}\nPCS/CTN: {数量} PCS\nCARTON SIZE: {尺寸} CM\nG.W./N.W.: {毛重}/{净重} KGS\nMADE IN CHINA', { fs: 16, weight: 800, wdth: 45, lh: 1.1 })] },
    { title: '外箱信息（居中）', cat: 'block', make: () => [
      T('{品名}\n{货号}\nCTN: {序号}/{总数}', { fs: 18, weight: 800, wdth: 115, ls: 0.04, align: 'center', lh: 1.05, autoW: false, w: 88 }),
      T('G.W.: {毛重} KGS\nMEAS.: {尺寸} CM', { y: 24, fs: 13, weight: 600, wdth: 115, ls: 0.04, align: 'center', lh: 1.1, autoW: false, w: 88 }),
    ] },
    { title: '货号 + 大数量', cat: 'block', make: () => [
      T('{货号}', { fs: 28, weight: 800, wdth: 70, align: 'center', autoW: false, w: 50 }),
      T('{品名}', { y: 11, fs: 18, weight: 600, wdth: 85, align: 'center', autoW: false, w: 50 }),
      T('{数量}', { y: 20, fs: 46, weight: 700, wdth: 85, align: 'center', autoW: false, w: 50 }),
      T('PCS', { y: 37, fs: 11, weight: 700, ls: 0.4, align: 'center', autoW: false, w: 50 }),
    ] },
    { title: '方框编号', cat: 'block', make: () => [
      S('rect', { w: 90, h: 52, sw: 0.5 }),
      T('{货号}', { x: 0, y: 8, w: 90, autoW: false, align: 'center', fs: 64, weight: 500, wdth: 100 }),
      T('{联系方式}', { x: 0, y: 34, w: 90, autoW: false, align: 'center', fs: 26, weight: 500, wdth: 70, cond: { field: '联系方式', op: 'filled' } }),
    ] },
    { title: '三角标 + 箱号', cat: 'block', make: () => [
      S('triangle', { w: 72, h: 22, sw: 0.5 }),
      T('{主标记}', { x: 18, y: 8, w: 36, autoW: false, fit: true, align: 'center', fs: 30, weight: 500 }),
      T('C/NO.: {序号}', { x: 0, y: 30, w: 72, autoW: false, align: 'center', fs: 22, weight: 400, wdth: 110, ls: 0.03 }),
    ] },
    { title: '菱形标', cat: 'block', make: () => [
      S('diamond', { w: 50, h: 34, sw: 0.6 }),
      T('{主标记}', { x: 10, y: 10, w: 30, autoW: false, fit: true, align: 'center', fs: 30, weight: 800 }),
    ] },
    { title: '圆圈标', cat: 'block', make: () => [
      S('ellipse', { w: 36, h: 36, sw: 0.6 }),
      T('{主标记}', { x: 8, y: 7, w: 20, autoW: false, fit: true, align: 'center', fs: 48, weight: 800 }),
    ] },
    { title: '反白横条', cat: 'block', make: () => [
      S('rect', { w: 88, h: 12, fill: true, sw: 0.1 }),
      T('MADE IN CHINA', { x: 0, y: 2.2, w: 88, autoW: false, align: 'center', fs: 20, weight: 800, wdth: 80, color: '#ffffff' }),
    ] },
    // 包装标志
    { title: '向上', cat: 'symbol', make: () => [{ type: 'symbol', kind: 'up', x: 0, y: 0, w: 16, h: 16, rot: 0, frame: true }] },
    { title: '易碎', cat: 'symbol', make: () => [{ type: 'symbol', kind: 'fragile', x: 0, y: 0, w: 16, h: 16, rot: 0, frame: true }] },
    { title: '怕湿', cat: 'symbol', make: () => [{ type: 'symbol', kind: 'dry', x: 0, y: 0, w: 16, h: 16, rot: 0, frame: true }] },
    { title: '堆码极限', cat: 'symbol', make: () => [{ type: 'symbol', kind: 'stack', x: 0, y: 0, w: 16, h: 16, rot: 0, frame: true }] },
    { title: '三个标志一排', cat: 'symbol', make: () => ['dry', 'up', 'fragile'].map((k, i) => ({ type: 'symbol', kind: k, x: i * 17, y: 0, w: 16, h: 16, rot: 0, frame: true })) },
    { title: '信息表格', cat: 'block', make: () => [M.tableEl()] },
    { title: '四面唛表格 + 红色警示条', cat: 'block', make: () => M.tableMark().map((e) => Object.assign(e, { y: e.y - 10 })) },

  ];

  // 元素：唛头的基本构件，每种一个入口（点一下放到中央，或拖到想放的位置）
  // 模块（上面的 M.MODULES）是用元素拼好的组合，可以自己新建、修改
  const IMG = () => ({ type: 'image', x: 0, y: 0, w: 30, h: 24, rot: 0, src: '', gray: false });
  // 表格：cols / rows 是比例（建议直接写 mm），cells[r][c] = { t, cs, rs, align, valign, fs, weight, color, fill, wrap }
  const L = (t) => ({ t, weight: 700 });
  const TB = (o) => Object.assign({ type: 'table', x: 0, y: 0, w: 80, h: 40, rot: 0, font: 'archivo', fs: 11, weight: 400, color: '#000', align: 'left', valign: 'middle', pad: 2, bw: 0.5, bc: '#000',
    cols: [32, 48], rows: [10, 10, 10, 10], cells: [[L('ITEM NO.:'), { t: '{货号}' }], [L('QTY:'), { t: '{数量} PCS' }], [L('G.W.:'), { t: '{毛重} KG' }], [L('MEAS.:'), { t: '{尺寸} CM' }]] }, o || {});
  M.tableEl = TB;
  // 客户常用的“四面唛”：标题行写货号（红色、合并两格），下面是 品名 / 货号 / 数量 / 毛重 / 尺寸
  M.tableMark = () => {
    const red = '#d7262e', fs = 13;
    const lab = (t) => ({ t, weight: 700, fs });
    return [
      TB({ x: 3.8, y: 10, w: 92.4, h: 57, cols: [37, 55.4], rows: [9.5, 9.5, 9.5, 9.5, 9.5, 9.5], pad: 2.4, bw: 0.45,
        cells: [[{ t: '{货号}', cs: 2, align: 'center', fs: 26, weight: 800, color: red }, {}],
          [lab('PRODUCT NAME:'), { t: '{品名}', fs }], [lab('ITEM NO.:'), { t: '{货号}', fs }], [lab('Qty:'), { t: '{数量} PCS', fs }], [lab('G.W:'), { t: '{毛重} KG', fs }], [lab('MEAS:'), { t: '{尺寸} CM', fs }]] }),
      { type: 'rect', x: 3.8, y: 69.6, w: 92.4, h: 26.8, rot: 0, sw: 0.5, fill: true, noStroke: true, r: 0, color: red },
      { type: 'symbol', kind: 'up', x: 6.2, y: 72, w: 22, h: 22, rot: 0, frame: true, color: '#ffffff', bg: red },
      T('Осторожно !!!!\nТранспортировать\nпо направлению.', { x: 29.6, y: 75.4, font: 'oswald', fs: 10.5, weight: 500, lh: 1.32, wdth: 82, color: '#ffffff' }),
      { type: 'symbol', kind: 'fragile', x: 54.8, y: 72, w: 22, h: 22, rot: 0, frame: true, color: '#ffffff', bg: red },
      T('ОСТОРОЖНО !\nХРУПКОЕ', { x: 78.2, y: 77.6, font: 'oswald', fs: 11.6, weight: 500, lh: 1.32, wdth: 63, color: '#ffffff' }),
    ];
  };
  M.ELEMENTS = [
    { k: 'text', t: '文字', icon: 'etext', note: '点击画板输入，拖动设定宽度', make: () => [T('')] },
    { k: 'vtext', t: '竖排文字', icon: 'evtext', make: () => [T('{品名}', { vertical: true, font: 'notosc' })] },
    { k: 'image', t: '图片 / Logo', s: '图片', icon: 'eimage', pick: true, note: '支持 PNG、JPG、SVG。也可以直接拖进画板或 ⌘V 粘贴', make: () => [IMG()] },
    { k: 'dm', t: 'DataMatrix', s: 'DM 码', icon: 'eqr', make: () => [{ type: 'qr', sym: 'dm', x: 0, y: 0, w: 16, h: 16, rot: 0, data: '{货号}', quiet: true }] },
    { k: 'qr', t: '二维码', icon: 'eqr', make: () => [{ type: 'qr', x: 0, y: 0, w: 20, h: 20, rot: 0, data: '{货号}', ec: M.qrEcDefault || 'M', quiet: true }] },
    { k: 'ean', t: 'EAN-13', icon: 'ebar', note: '商品条码，默认填 {条码}', make: () => [{ type: 'barcode', x: 0, y: 0, w: 38, h: 20, rot: 0, code: '{条码}', showText: true }] },
    { k: 'itf', t: 'ITF-14', icon: 'ebar', note: '外箱条码，默认填 {箱码}', make: () => [{ type: 'barcode', fmt: 'itf14', x: 0, y: 0, w: 72, h: 18, rot: 0, code: '{箱码}', showText: true }] },
    { k: 'gs1', t: 'GS1-128', icon: 'ebar', note: '物流条码：(02) 箱内商品条码 + (37) 数量，也可以写 (00) SSCC', make: () => [{ type: 'barcode', fmt: 'gs1128', x: 0, y: 0, w: 80, h: 20, rot: 0, code: '(02)0{条码}(37){数量}', showText: true }] },
    { k: 'c128', t: 'Code 128', s: 'C128', icon: 'ebar', note: '字母数字都能编，默认填 {货号}', make: () => [{ type: 'barcode', fmt: 'code128', x: 0, y: 0, w: 50, h: 16, rot: 0, code: '{货号}', showText: true }] },
    { k: 'table', t: '表格', icon: 'etable', note: '在画板上放置空表，双击单元格输入', make: () => [TB({ w: 60, h: 30, cols: [30, 30], rows: [10, 10, 10], cells: [[{}, {}], [{}, {}], [{}, {}]] })] },
    { k: 'rect', t: '矩形', icon: 'erect', make: () => [S('rect')] },
    { k: 'ellipse', t: '椭圆', icon: 'eellipse', make: () => [S('ellipse', { w: 30, h: 20 })] },
    { k: 'triangle', t: '三角形', icon: 'etri', make: () => [S('triangle', { w: 40, h: 14 })] },
    { k: 'diamond', t: '菱形', icon: 'edia', make: () => [S('diamond', { w: 28, h: 20 })] },
    { k: 'line', t: '直线', icon: 'eline', make: () => [S('line', { w: 60, h: 1, sw: 0.5 })] },
    { k: 'arrow', t: '箭头', icon: 'earrow', make: () => [S('arrow', { w: 30, h: 6, sw: 0.8 })] },
  ];

  M.MODULE_CATS = [
    { id: 'field', t: '字段行', note: '大括号里的内容按当前箱规自动填写' },
    { id: 'block', t: '组合块', note: '' },
    { id: 'shape', t: '图形', note: '' },
    { id: 'symbol', t: '包装标志', note: '' },
    { id: 'basic', t: '基础', note: '' },
  ];

  // 整版模板（来自常用的唛头样式）
  const a6 = { w: 148, h: 105 };
  const markText = (text, x, y, w, fs, style) => T(text, {
    x, y, w, fs, font: 'roboto', weight: 500, wdth: 100, lh: 1.38, ls: 0,
    align: 'left', autoW: false, fit: true, vertical: false, color: '#000', ...style,
  });
  M.STARTERS = [
    { title: '外箱信息', mark: { w: 100, h: 70 }, make: () => [Object.assign(M.MODULES[13].make()[0], { x: 6, y: 6 }), { type: 'barcode', x: 56, y: 46, w: 38, h: 19, rot: 0, code: '{条码}', showText: true }] },
    { title: '基础外箱唛', mark: a6,
      demo: { 货号: 'DEMO-A100', 数量: '48', 毛重: '12.8', 净重: '10.2', 尺寸: '42×28×26' }, make: () => [
        markText('{唛头标题}\nITEM NO: {货号}\nQTY/CTN: {数量} PCS\nG.W: {毛重} KGS\nN.W: {净重} KGS\nMEAS: {尺寸} CM', 9.5, 7.5, 129, 31, { lh: 1.35, optionalFields: ['唛头标题'] }),
      ] },
    { title: '大字代码唛', mark: a6,
      demo: { 主标记: 'XY', 货号: 'DEMO-B200', 数量: '36' }, make: () => [
        markText('{主标记}', 10.5, 13, 127, 94, { weight: 750, align: 'center', lh: 1 }),
        markText('ITEM NO: {货号}\nQTY: {数量} PCS', 14.5, 56, 119, 34),
      ] },
    { title: '菱形标唛', mark: a6,
      demo: { 主标记: 'TEST-03', 货号: 'DEMO-C300', 数量: '18', 毛重: '9.4', 尺寸: '38×25×24' }, make: () => [
        S('diamond', { x: 29, y: 7, w: 90, h: 32.5, sw: 1.2, color: '#000' }),
        markText('{主标记}', 41, 16.5, 66, 27, { weight: 650, align: 'center', lh: 1 }),
        markText('ITEM NO: {货号}\nQTY: {数量} PCS\nG.W: {毛重} KGS\nMEAS: {尺寸} CM', 16, 45, 116, 27),
      ] },
    { title: '双行识别唛', mark: a6, demo: { 简码: 'AB-01', 名称: '示例名称' }, make: () => [
        markText('{简码}', 10, 27, 128, 43, { align: 'center', lh: 1.12 }),
        markText('{名称}', 10, 55, 128, 39.5, { font: 'notosc', weight: 620, align: 'center', lh: 1.12 }),
      ] },
    { title: '居中信息', mark: { w: 100, h: 60 }, make: () => M.MODULES[14].make().map((e) => Object.assign(e, { x: 6, y: e.y + 8 })) },
    { title: '货号 + 数量', mark: { w: 70, h: 60 }, make: () => M.MODULES[15].make().map((e) => Object.assign(e, { x: 10, y: e.y + 8 })) },
    { title: '方框编号', mark: { w: 100, h: 62 }, make: () => M.MODULES[16].make().map((e) => Object.assign(e, { x: e.x + 5, y: e.y + 5 })) },
    { title: '三角标', mark: { w: 90, h: 60 }, make: () => M.MODULES[17].make().map((e) => Object.assign(e, { x: e.x + 9, y: e.y + 8 })) },
    { title: '表格四面唛', mark: { w: 100, h: 100 }, make: () => M.tableMark() },
    { title: '空白', blank: true, mark: { w: 100, h: 70 }, make: () => [] },
  ];
})();
