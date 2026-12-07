// 每个打开的文件有独立草稿。IndexedDB 保存带图片的大草稿，浏览器缓存保留写入完成前的短暂副本。
window.CartonlyWorkspace = (() => {
  'use strict';

  const localFiles = !!window.cartonly?.files;
  const sessionKey = localFiles ? 'cm.localWorkspace' : 'cm.workspace';
  const draftKey = (id) => localFiles ? 'file:' + id : id;
  const mirrorKey = (id) => sessionKey + '.draft.' + id;
  let database;

  function open() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open('cartonly-workspace', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('drafts');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(() => null);
    return database;
  }

  function readSession() {
    try { return JSON.parse(localStorage.getItem(sessionKey) || 'null'); } catch (e) { return null; }
  }

  function writeSession(session) {
    try { localStorage.setItem(sessionKey, JSON.stringify(session)); return true; } catch (e) { return false; }
  }

  async function readDraft(id) {
    try {
      const mirror = localStorage.getItem(mirrorKey(id));
      if (mirror !== null) return mirror || null;
    } catch (e) {}
    const db = await open();
    if (!db) return null;
    return new Promise((resolve) => {
      const request = db.transaction('drafts').objectStore('drafts').get(draftKey(id));
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  function writeDraft(id, text) {
    let mirrored = false;
    try { localStorage.setItem(mirrorKey(id), text || ''); mirrored = true; } catch (e) {}
    const done = (async () => {
      const db = await open();
      if (!db) return false;
      return new Promise((resolve) => {
        const transaction = db.transaction('drafts', 'readwrite');
        const drafts = transaction.objectStore('drafts');
        if (text) drafts.put(text, draftKey(id)); else drafts.delete(draftKey(id));
        transaction.onabort = () => resolve(false);
        transaction.onerror = () => resolve(false);
        transaction.oncomplete = () => resolve(true);
      });
    })().catch(() => false);
    return { mirrored, done };
  }

  function clearMirror(id) {
    try { localStorage.removeItem(mirrorKey(id)); } catch (e) {}
  }

  return { readSession, writeSession, readDraft, writeDraft, clearMirror };
})();
