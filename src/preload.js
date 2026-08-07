const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('linguaFlow', {
  setWindowMode: (mode) => ipcRenderer.invoke('set-window-mode', mode),
  resizeQuickWindow: (contentHeight) => ipcRenderer.invoke('resize-quick-window', contentHeight),
  generate: (payload) => ipcRenderer.invoke('generate', payload),
  getClipboardText: () => ipcRenderer.invoke('get-clipboard-text'),
  copyText: (text) => ipcRenderer.invoke('copy-text', text),
  pasteText: (text) => ipcRenderer.invoke('paste-text', text),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  updateSettings: (patch) => ipcRenderer.invoke('update-settings', patch),
  listCorpusItems: () => ipcRenderer.invoke('list-corpus-items'),
  listGenerationRecords: () => ipcRenderer.invoke('list-generation-records'),
  listTodayGenerationRecords: () => ipcRenderer.invoke('list-today-generation-records'),
  storeGenerationRecord: (id, options) => ipcRenderer.invoke('store-generation-record', id, options),
  unstoreGenerationRecord: (id) => ipcRenderer.invoke('unstore-generation-record', id),
  toggleFavoriteGeneration: (id) => ipcRenderer.invoke('toggle-favorite-generation', id),
  deleteCorpusItem: (id) => ipcRenderer.invoke('delete-corpus-item', id),
  updateCorpusFavorite: (id, value) => ipcRenderer.invoke('update-corpus-favorite', id, value),
  incrementCopyCount: (id, field) => ipcRenderer.invoke('increment-copy-count', id, field),
  onShortcutPrefill: (callback) => {
    ipcRenderer.removeAllListeners('shortcut-prefill');
    ipcRenderer.on('shortcut-prefill', (_event, payload) => callback(payload));
  },
  onAppOpen: (callback) => {
    ipcRenderer.removeAllListeners('app-open');
    ipcRenderer.on('app-open', (_event, payload) => callback(payload));
  }
});
