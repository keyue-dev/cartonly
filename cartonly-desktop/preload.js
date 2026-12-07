const { contextBridge, ipcRenderer, webUtils } = require('electron');
const versionArg = '--cartonly-version=';
contextBridge.exposeInMainWorld('cartonly', {
  desktop: true,
  platform: process.platform,
  version: process.argv.find((arg) => arg.startsWith(versionArg))?.slice(versionArg.length),
  onWindowExpanded: (callback) => {
    ipcRenderer.on('window-expanded', (_event, expanded) => callback(expanded));
  },
  savePDF: (name) => ipcRenderer.invoke('save-pdf', name),
  exportPrintPDF: (name, document) => ipcRenderer.invoke('export-print-pdf', name, document),
  saveBackup: (name, contents) => ipcRenderer.invoke('save-backup', name, contents),
  saveProject: (name, contents) => ipcRenderer.invoke('save-project', name, contents),
  files: {
    choose: (directory, multiple = true) => ipcRenderer.invoke('projects-choose', directory, multiple),
    read: (path) => ipcRenderer.invoke('projects-read', path),
    thumbnail: (path, preview) => ipcRenderer.invoke('project-thumbnail', path, preview),
    save: (options) => ipcRenderer.invoke('projects-save', options),
    pin: (directory) => ipcRenderer.invoke('projects-pin', directory),
    list: (directory) => ipcRenderer.invoke('projects-list', directory),
    reveal: (path, folder = false) => ipcRenderer.invoke('projects-reveal', path, folder),
    pathForFile: (file) => webUtils.getPathForFile(file),
    pending: () => ipcRenderer.invoke('projects-pending'),
    onAvailable: (callback) => ipcRenderer.on('projects-available', () => callback()),
    onClose: (callback) => ipcRenderer.on('projects-close', () => callback()),
    closeResult: (approved) => ipcRenderer.send('projects-close-result', approved),
  },
  listPrinters: () => ipcRenderer.invoke('list-printers'),
  printLabels: (document, options) => ipcRenderer.invoke('print-labels', document, options),
  ...(process.platform === 'win32' ? {
    setTitleBarTheme: (light) => ipcRenderer.invoke('title-bar-theme', light),
  } : {}),
});
