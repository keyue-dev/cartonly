'use strict';

const { app, dialog, shell } = require('electron');
const { createHash, randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const extension = '.cartonly';
const filters = [{ name: 'Cartonly 唛头文件', extensions: ['cartonly'] }];
const isProject = (value) => typeof value === 'string' && path.isAbsolute(value) && path.extname(value).toLowerCase() === extension;
const pathKey = (value) => process.platform === 'win32' ? value.toLowerCase() : value;
const digest = (data) => createHash('sha256').update(data).digest('hex');
const projectName = (value) => path.basename(value).slice(0, -extension.length);

function entry(value, stat) {
  return {
    path: value, key: pathKey(value), directory: path.dirname(value),
    name: stat.isDirectory() ? path.basename(value) || value : projectName(value),
    modified: stat.mtimeMs,
  };
}

async function readProject(value) {
  if (!isProject(value)) throw new Error('请选择 .cartonly 文件。');
  const real = await fs.realpath(value);
  const [contents, info] = await Promise.all([fs.readFile(real), fs.stat(real)]);
  return { ...entry(real, info), revision: digest(contents), text: contents.toString('utf8') };
}

async function validDirectory(directory) {
  if (typeof directory === 'string' && path.isAbsolute(directory)) {
    try { if ((await fs.stat(directory)).isDirectory()) return directory; } catch {}
  }
  return app.getPath('documents');
}

async function chooseProjects(owner, directory, multiple) {
  const result = await dialog.showOpenDialog(owner, {
    title: '打开唛头文件', defaultPath: await validDirectory(directory),
    properties: multiple ? ['openFile', 'multiSelections'] : ['openFile'], filters,
  });
  return result.canceled ? [] : result.filePaths;
}

async function chooseFolder(owner, directory) {
  const result = await dialog.showOpenDialog(owner, {
    title: '选择常用文件夹', defaultPath: await validDirectory(directory), properties: ['openDirectory'],
  });
  if (result.canceled || !result.filePaths.length) return null;
  const real = await fs.realpath(result.filePaths[0]);
  return entry(real, await fs.stat(real));
}

async function listFolder(directory) {
  if (typeof directory !== 'string' || !path.isAbsolute(directory)) throw new Error('文件夹路径无效。');
  const children = await fs.readdir(directory, { withFileTypes: true });
  const items = await Promise.all(children.filter((child) => child.isDirectory() || (child.isFile() && path.extname(child.name).toLowerCase() === extension))
    .map(async (child) => {
      const full = path.join(directory, child.name);
      try { return { ...entry(full, await fs.stat(full)), folder: child.isDirectory() }; }
      catch { return null; }
    }));
  return items.filter(Boolean);
}

async function revisionAt(value) {
  try { return digest(await fs.readFile(value)); }
  catch (error) { if (error.code === 'ENOENT') return ''; throw error; }
}

async function destination(value) {
  try { return await fs.realpath(value); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return path.join(await fs.realpath(path.dirname(value)), path.basename(value));
  }
}

const writes = new Set();
async function saveProject(owner, options) {
  const { project, revision, documentId, chooseLocation, name, text, directory, occupied = [] } = options;
  if (typeof text !== 'string') throw new Error('唛头文件内容无效。');
  let target = project;
  if (!target || chooseLocation) {
    const base = String(name || '未命名').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').replace(/[. ]+$/, '').slice(0, 140) || '未命名';
    const result = await dialog.showSaveDialog(owner, {
      title: project ? '另存为' : '保存唛头文件',
      defaultPath: path.join(await validDirectory(directory), base + extension), filters,
    });
    if (result.canceled || !result.filePath) return { status: 'canceled' };
    target = isProject(result.filePath) ? result.filePath : result.filePath + extension;
    if (target !== result.filePath && await revisionAt(target)) {
      const answer = await dialog.showMessageBox(owner, {
        type: 'warning', message: '同名唛头文件已存在。', detail: target,
        buttons: ['取消', '替换'], cancelId: 0, defaultId: 0,
      });
      if (answer.response !== 1) return { status: 'canceled' };
    }
  }
  if (!isProject(target)) throw new Error('请选择 .cartonly 文件。');
  target = await destination(target);
  const key = pathKey(target);
  if (occupied.includes(key) || writes.has(key)) return { status: 'occupied' };
  writes.add(key);
  const temp = path.join(path.dirname(target), `.cartonly-${randomUUID()}.tmp`);
  try {
    const sameFile = project && key === pathKey(project);
    const before = await revisionAt(target);
    if (sameFile && before !== revision) return { status: 'conflict' };
    const file = JSON.parse(text);
    if (!file?.document) throw new Error('唛头文件内容无效。');
    file.document.name = projectName(target);
    if (project) file.document.id = sameFile ? (documentId || file.document.id) : 't' + randomUUID();
    const contents = Buffer.from(JSON.stringify(file), 'utf8');
    const handle = await fs.open(temp, 'wx');
    try { await handle.writeFile(contents); await handle.sync(); }
    finally { await handle.close(); }
    if (await revisionAt(target) !== before) return { status: 'conflict' };
    await fs.rename(temp, target);
    return { status: 'saved', ...entry(target, await fs.stat(target)), documentId: file.document.id, revision: digest(contents) };
  } finally {
    writes.delete(key);
    await fs.unlink(temp).catch(() => {});
  }
}

function registerProjects(ipcMain, appWindow) {
  ipcMain.handle('projects-choose', (ev, directory, multiple) => chooseProjects(appWindow(ev), directory, multiple));
  ipcMain.handle('projects-read', (ev, value) => { appWindow(ev); return readProject(value); });
  ipcMain.handle('projects-save', (ev, options) => saveProject(appWindow(ev), options));
  ipcMain.handle('projects-pin', (ev, directory) => chooseFolder(appWindow(ev), directory));
  ipcMain.handle('projects-list', (ev, directory) => { appWindow(ev); return listFolder(directory); });
  ipcMain.handle('projects-reveal', async (ev, value, folder) => {
    appWindow(ev);
    if (typeof value !== 'string' || !path.isAbsolute(value) || (!folder && !isProject(value))) return false;
    const info = await fs.stat(value).catch(() => null);
    if (folder) return !!info?.isDirectory() && !(await shell.openPath(value));
    if (!info?.isFile()) return false;
    shell.showItemInFolder(value);
    return true;
  });
}

module.exports = { registerProjects, isProject };
