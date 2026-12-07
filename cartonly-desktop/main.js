// Cartonly 桌面版：在 Electron 内部处理页面和数据请求。
'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, Menu, session } = require('electron');
const { createHash, randomUUID } = require('node:crypto');
const path = require('path');
const fs = require('fs');
const { registerProjects, isProject } = require('./projects');

app.setName('Cartonly');
app.commandLine.appendSwitch('disable-background-networking');
const profile = app.commandLine.getSwitchValue('user-data-dir');
if (profile) {
  const dir = path.resolve(profile);
  fs.mkdirSync(dir, { recursive: true });
  app.setPath('userData', dir);
}

if (!app.requestSingleInstanceLock()) { app.quit(); return; }

// 保留原来的网址以继续读取旧版的本机草稿和偏好。
const APP_URL = 'http://127.0.0.1:47821/';
const WINDOWS = process.platform === 'win32';
const printDocuments = new Map();
let submittingPrint = false;
let win = null;
let projectsReady = false;
let closePrompt = false;
let closeApproved = false;
const pendingProjects = process.argv.slice(1).filter(isProject);

async function boot() {
  process.env.DATA_DIR = path.join(app.getPath('userData'), 'data');
  const { handleRequest } = require('./app/server.js');
  const localSession = session.defaultSession;
  localSession.protocol.handle('http', (request) => {
    if (!request.url.startsWith(APP_URL)) return new Response(null, { status: 403 });
    const { pathname } = new URL(request.url);
    if (printDocuments.has(pathname) && request.method === 'GET') {
      const html = printDocuments.get(pathname);
      printDocuments.delete(pathname);
      return new Response(html, { headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; base-uri 'none'; form-action 'none'",
      } });
    }
    return handleRequest(request.method, pathname, request.body);
  });
  localSession.webRequest.onBeforeRequest(({ url }, respond) => {
    respond({ cancel: !url.startsWith(APP_URL) && !url.startsWith('data:') && !url.startsWith('blob:') });
  });
  localSession.setPermissionRequestHandler((_contents, _permission, respond) => respond(false));
  app.setAppUserModelId('com.keyue.cartonly');
  await createWindow();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 700,
    title: 'Cartonly', backgroundColor: '#181818', show: false, autoHideMenuBar: true,
    ...(WINDOWS ? {
      titleBarStyle: 'hidden',
      titleBarOverlay: { color: '#00000000', symbolColor: '#e2e2e2', height: 53 },
    } : {}),
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      additionalArguments: [`--cartonly-version=${app.getVersion()}`],
    },
  });
  Menu.setApplicationMenu(null);
  const sendWindowLayout = () => win.webContents.send('window-expanded', win.isMaximized() || win.isFullScreen());
  for (const event of ['maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen']) {
    win.on(event, sendWindowLayout);
  }
  win.webContents.on('did-finish-load', sendWindowLayout);
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.on('close', (event) => {
    if (!projectsReady || closeApproved) return;
    event.preventDefault();
    if (closePrompt) return;
    closePrompt = true;
    win.webContents.send('projects-close');
  });
  win.on('closed', () => { win = null; projectsReady = closePrompt = closeApproved = false; });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => { if (!url.startsWith(APP_URL)) event.preventDefault(); });
  // 开发时可用 F12 打开开发者工具，F5 刷新。
  win.webContents.on('before-input-event', (e, inp) => {
    if (inp.type !== 'keyDown') return;
    if (!app.isPackaged && inp.key === 'F12') { win.webContents.toggleDevTools(); e.preventDefault(); }
    else if (inp.key === 'F5') { win.webContents.reloadIgnoringCache(); e.preventDefault(); }
  });
  return win.loadURL(APP_URL);
}

function appWindow(ev) {
  const wc = ev.sender;
  if (wc !== win?.webContents || ev.senderFrame !== wc.mainFrame || !ev.senderFrame.url.startsWith(APP_URL)) {
    throw new Error('无法从此窗口执行操作');
  }
  return win;
}

registerProjects(ipcMain, appWindow);
ipcMain.handle('projects-pending', (ev) => {
  appWindow(ev);
  projectsReady = true;
  return pendingProjects.splice(0);
});
ipcMain.on('projects-close-result', (ev, approved) => {
  const owner = appWindow(ev);
  closePrompt = false;
  if (approved === true) {
    closeApproved = true;
    owner.close();
  }
});

async function saveExport(window, name, data, extension, type) {
  const safe = String(name || '唛头').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').slice(0, 140);
  const r = await dialog.showSaveDialog(window, {
    defaultPath: path.join(app.getPath('documents'), `${safe}.${extension}`),
    filters: [{ name: type, extensions: [extension] }],
  });
  if (r.canceled || !r.filePath) return { ok: false };
  await fs.promises.writeFile(r.filePath, data);
  shell.showItemInFolder(r.filePath);
  return { ok: true, path: r.filePath };
}

ipcMain.handle('save-pdf', async (ev, name) => {
  const owner = appWindow(ev);
  const data = await owner.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true });
  return saveExport(owner, name, data, 'pdf', 'PDF');
});

ipcMain.handle('save-backup', (ev, name, contents) => {
  const owner = appWindow(ev);
  if (typeof contents !== 'string') throw new Error('备份内容无效');
  return saveExport(owner, name, contents, 'json', 'JSON 备份');
});

ipcMain.handle('save-project', (ev, name, contents) => {
  const owner = appWindow(ev);
  if (typeof contents !== 'string') throw new Error('唛头文件内容无效');
  return saveExport(owner, name, contents, 'cartonly', 'Cartonly 唛头文件');
});

if (WINDOWS) {
  ipcMain.handle('title-bar-theme', (ev, light) => {
    appWindow(ev).setTitleBarOverlay({ symbolColor: light === true ? '#373737' : '#e2e2e2' });
  });
}

ipcMain.handle('list-printers', async (ev) => {
  const printers = await appWindow(ev).webContents.getPrintersAsync();
  return printers.map(({ name, displayName, isDefault }) => ({ name, displayName, isDefault }));
});

// 每次输出都用独立的页面快照，编辑器和确认稿可以继续使用自己的页面。
async function withPrintDocument({ widthMm, heightMm, markup, images }, output, viewport) {
  if (![widthMm, heightMm].every((size) => Number.isFinite(size) && size >= 1)) {
    throw new Error('纸张尺寸无效');
  }
  if (typeof markup !== 'string' || !markup) throw new Error('没有可输出的页面');
  const requestPath = `/_print/${randomUUID()}`;
  const printWindow = new BrowserWindow({
    show: false,
    ...(viewport && { ...viewport, useContentSize: true }),
    webPreferences: { sandbox: true, contextIsolation: true, backgroundThrottling: false },
  });
  const { webContents } = printWindow;
  webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  webContents.on('will-navigate', (event) => event.preventDefault());
  printDocuments.set(requestPath, `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
    <title>Cartonly</title><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/app.css">
    <style>@page { size: ${widthMm}mm ${heightMm}mm; margin: 0; }
      #print-root { display: block; color: #000; }</style>
    </head><body><div id="print-root">${markup}</div></body></html>`);
  try {
    await printWindow.loadURL(new URL(requestPath, APP_URL).href);
    await webContents.executeJavaScript(`(async () => {
      const sources = ${JSON.stringify(images)};
      const loaded = [...document.querySelectorAll('img[data-print-image]')].map((image) => {
        image.src = sources[Number(image.dataset.printImage)];
        return image.decode().catch(() => {});
      });
      await Promise.all([document.fonts.ready, ...loaded]);
      return true;
    })()`);
    return await output(webContents);
  } finally {
    printDocuments.delete(requestPath);
    if (!printWindow.isDestroyed()) printWindow.destroy();
  }
}

const thumbnailViewport = { width: 360, height: 224 };
ipcMain.handle('project-thumbnail', async (ev, source, preview) => {
  appWindow(ev);
  if (!isProject(source)) return null;
  const info = await fs.promises.stat(source).catch(() => null);
  if (!info?.isFile()) return null;
  const key = createHash('sha256').update(JSON.stringify([1, path.resolve(source), info.mtimeMs, info.size])).digest('hex');
  const folder = path.join(app.getPath('userData'), 'thumbnails');
  const target = path.join(folder, `${key}.png`);
  const cached = await fs.promises.readFile(target).catch(() => null);
  if (cached?.subarray(-8, -4).toString() === 'IEND') return `data:image/png;base64,${cached.toString('base64')}`;
  if (preview?.modified !== info.mtimeMs || typeof preview.markup !== 'string') return null;
  const { width, height } = thumbnailViewport;
  const image = await withPrintDocument({ widthMm: 100, heightMm: 70, markup: preview.markup, images: [] },
    (webContents) => webContents.capturePage({ x: 0, y: 0, width, height }), thumbnailViewport);
  if (image.isEmpty()) return null;
  const png = image.resize({ width, height }).toPNG();
  try {
    await fs.promises.mkdir(folder, { recursive: true });
    await fs.promises.writeFile(target, png);
    const entries = (await fs.promises.readdir(folder)).filter((name) => /^[a-f0-9]{64}\.png$/.test(name));
    if (entries.length > 150) {
      const times = await Promise.all(entries.map(async (name) => ({ name, time: (await fs.promises.stat(path.join(folder, name))).mtimeMs })));
      times.sort((a, b) => b.time - a.time);
      await Promise.all(times.slice(150).map(({ name }) => fs.promises.unlink(path.join(folder, name)).catch(() => {})));
    }
  } catch (_) { /* 缓存无法写入时，当前预览仍可使用。 */ }
  return `data:image/png;base64,${png.toString('base64')}`;
});

ipcMain.handle('export-print-pdf', async (ev, name, document) => {
  const owner = appWindow(ev);
  const data = await withPrintDocument(document, (webContents) => webContents.printToPDF({
    preferCSSPageSize: true, printBackground: true,
  }));
  return saveExport(owner, name, data, 'pdf', 'PDF');
});

ipcMain.handle('print-labels', async (ev, document, { deviceName, copies }) => {
  appWindow(ev);
  if (typeof deviceName !== 'string' || !deviceName || !Number.isInteger(copies) || copies < 1 || copies > 999) {
    throw new Error('打印机或份数无效');
  }
  if (submittingPrint) return { ok: false };
  const { widthMm, heightMm } = document;
  const pageSize = {
    width: Math.round(Math.min(widthMm, heightMm) * 1000),
    height: Math.round(Math.max(widthMm, heightMm) * 1000),
  };
  submittingPrint = true;
  try {
    return await withPrintDocument(document, (webContents) => new Promise((resolve) => webContents.print({
      silent: true,
      deviceName,
      copies,
      printBackground: true,
      landscape: widthMm > heightMm,
      pageSize,
      margins: { marginType: 'none' },
    }, (ok) => resolve({ ok }))));
  } finally {
    submittingPrint = false;
  }
});

app.on('second-instance', (_event, args) => {
  pendingProjects.push(...args.slice(1).filter(isProject));
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
    if (projectsReady && pendingProjects.length) win.webContents.send('projects-available');
  }
});
app.on('window-all-closed', () => app.quit());
app.whenReady().then(boot).catch((e) => { dialog.showErrorBox('Cartonly 启动失败', String(e && e.message || e)); app.quit(); });
