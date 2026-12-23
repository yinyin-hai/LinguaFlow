const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('linguaFlow', {
  platform: process.platform,
  arch: process.arch,
  setWindowMode: (mode) => ipcRenderer.invoke('set-window-mode', mode),
  resizeQuickWindow: (contentHeight) => ipcRenderer.invoke('resize-quick-window', contentHeight),
  hideWindow: () => ipcRenderer.invoke('hide-window'),
  generate: (payload) => ipcRenderer.invoke('generate', payload),
  getClipboardText: () => ipcRenderer.invoke('get-clipboard-text'),
  copyText: (text) => ipcRenderer.invoke('copy-text', text),
  pasteText: (text) => ipcRenderer.invoke('paste-text', text),
  speakText: (payload) => ipcRenderer.invoke('speak-text', payload),
  synthesizeSpeech: (payload) => ipcRenderer.invoke('synthesize-speech', payload),
  prewarmSpeech: (payload) => ipcRenderer.invoke('prewarm-speech', payload),
  stopSpeaking: () => ipcRenderer.invoke('stop-speaking'),
  getVoicePackStatus: () => ipcRenderer.invoke('get-voice-pack-status'),
  installVoicePacks: () => ipcRenderer.invoke('install-voice-packs'),
  cancelVoicePackInstall: () => ipcRenderer.invoke('cancel-voice-pack-install'),
  getTokenStats: () => ipcRenderer.invoke('get-token-stats'),
  clearTranslationCache: () => ipcRenderer.invoke('clear-translation-cache'),
  openLocalFolder: (kind) => ipcRenderer.invoke('open-local-folder', kind),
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
  },
  onGenerateStream: (callback) => {
    ipcRenderer.removeAllListeners('generate-stream');
    ipcRenderer.on('generate-stream', (_event, payload) => callback(payload));
  },
  onVoicePackProgress: (callback) => {
    ipcRenderer.removeAllListeners('voice-pack-progress');
    ipcRenderer.on('voice-pack-progress', (_event, payload) => callback(payload));
  }
});
