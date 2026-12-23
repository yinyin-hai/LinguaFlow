const { app, BrowserWindow, clipboard, globalShortcut, ipcMain, nativeTheme, screen, shell } = require('electron');
const path = require('path');
const { execFile } = require('child_process');
const translator = require('./translator');
const dictionary = require('./dictionary');
const store = require('./storage');
const speech = require('./speech');
const voiceInstaller = require('./voice-installer');
const platformHelper = require('./platform');

let mainWindow;
let cachedLinuxInputTool = null;

const WINDOW_SIZE = {
  quick: { width: 456, height: 304 },
  assistant: { width: 468, height: 700 }
};

const QUICK_WINDOW_LIMITS = {
  minHeight: 304,
  maxHeight: 580
};

function clampBoundsToWorkArea(bounds) {
  const display = screen.getDisplayMatching(bounds);
  const area = display.workArea;
  const width = Math.min(bounds.width, area.width);
  const height = Math.min(bounds.height, area.height);
  return {
    width,
    height,
    x: Math.min(Math.max(bounds.x, area.x), area.x + area.width - width),
    y: Math.min(Math.max(bounds.y, area.y), area.y + area.height - height)
  };
}

function applyWindowMode(mode, options = {}) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const size = WINDOW_SIZE[mode] || WINDOW_SIZE.quick;
  mainWindow.setMinimumSize(mode === 'assistant' ? 340 : 340, mode === 'assistant' ? 620 : 260);
  const currentBounds = mainWindow.getBounds();
  const nextBounds = clampBoundsToWorkArea({
    x: currentBounds.x,
    y: currentBounds.y,
    width: size.width,
    height: size.height
  });
  mainWindow.setBounds(nextBounds, true);
  if (options.center) mainWindow.center();
}

function resizeQuickWindow(contentHeight) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const currentBounds = mainWindow.getBounds();
  const contentBounds = mainWindow.getContentBounds();
  const frameHeight = Math.max(0, currentBounds.height - contentBounds.height);
  const display = screen.getDisplayMatching(currentBounds);
  const maxHeight = Math.min(QUICK_WINDOW_LIMITS.maxHeight, display.workArea.height);
  const requestedHeight = Math.round(Number(contentHeight) || WINDOW_SIZE.quick.height);
  const height = Math.min(
    Math.max(requestedHeight + frameHeight, QUICK_WINDOW_LIMITS.minHeight),
    maxHeight
  );

  if (Math.abs(currentBounds.height - height) < 2 && currentBounds.width === WINDOW_SIZE.quick.width) {
    return;
  }

  const nextBounds = clampBoundsToWorkArea({
    x: currentBounds.x,
    y: currentBounds.y,
    width: WINDOW_SIZE.quick.width,
    height
  });
  mainWindow.setBounds(nextBounds, true);
}

function createWindow() {
  nativeTheme.themeSource = 'light';

  mainWindow = new BrowserWindow({
    ...WINDOW_SIZE.quick,
    minWidth: 340,
    minHeight: 260,
    show: false,
    alwaysOnTop: true,
    title: 'LinguaFlow',
    backgroundColor: '#eef4f1',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  if (process.platform === 'darwin') {
    try {
      mainWindow.setAlwaysOnTop(true, 'floating');
      mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    } catch (_error) {
      // Ignore macOS workspace option errors.
    }
  }
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  mainWindow.once('ready-to-show', () => {
    applyWindowMode('quick', { center: true });
    mainWindow.show();
    mainWindow.focus();
    mainWindow.webContents.send('app-open', { mode: 'quick' });
  });
}

function getLinuxInputTool() {
  if (cachedLinuxInputTool === null) {
    cachedLinuxInputTool = process.platform === 'linux'
      ? platformHelper.detectLinuxInputTool()
      : '';
  }
  return cachedLinuxInputTool;
}

function copySelectedTextFromForegroundApp() {
  return new Promise((resolve) => {
    // On Linux (X11 / primary-selection Wayland), reading PRIMARY selection is instant and avoids sending Ctrl+C (SIGINT) to terminals.
    if (process.platform === 'linux') {
      try {
        const primarySelection = clipboard.readText('selection').trim();
        if (primarySelection) {
          resolve({ text: primarySelection, hasSelectedText: true });
          return;
        }
      } catch (_error) {
        // Fallback to simulated copy below if available.
      }
    }

    const linuxTool = getLinuxInputTool();
    const spec = platformHelper.buildCopyShortcutCommand({
      platform: process.platform,
      linuxTool
    });
    if (!spec) {
      resolve({ text: '', hasSelectedText: false });
      return;
    }

    const originalClipboard = clipboard.readText();
    const sentinel = `__LINGUAFLOW_SELECTION_SENTINEL_${Date.now()}__`;
    clipboard.writeText(sentinel);

    const runCopy = () => {
      execFile(spec.command, spec.args, { windowsHide: true }, () => {
        setTimeout(() => {
          const copiedText = clipboard.readText().trim();
          const hasSelectedText = Boolean(copiedText && copiedText !== sentinel);
          clipboard.writeText(originalClipboard);
          resolve({
            text: hasSelectedText ? copiedText : '',
            hasSelectedText
          });
        }, 220);
      });
    };

    if (spec.delayMs > 0) {
      setTimeout(runCopy, spec.delayMs);
    } else {
      runCopy();
    }
  });
}

async function showQuickTranslate() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
    return;
  }
  const result = await copySelectedTextFromForegroundApp();
  if (process.platform === 'darwin' && typeof app.show === 'function') {
    app.show();
  }
  applyWindowMode('quick');
  mainWindow.show();
  mainWindow.focus();
  store.addEvent('shortcut', { hasSelectedText: result.hasSelectedText });
  mainWindow.webContents.send('shortcut-prefill', {
    mode: 'quick',
    text: result.text,
    autoGenerate: result.hasSelectedText
  });
}

function pasteTextToPreviousApp(text) {
  return new Promise((resolve) => {
    const originalClipboard = clipboard.readText();
    clipboard.writeText(text || '');

    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.hide();
    }
    if (process.platform === 'darwin' && typeof app.hide === 'function') {
      app.hide();
    }

    const linuxTool = getLinuxInputTool();
    const spec = platformHelper.buildPasteShortcutCommand({
      platform: process.platform,
      linuxTool
    });
    if (!spec) {
      store.addEvent('replace', { ok: false, reason: 'missing_tool' });
      resolve({
        ok: false,
        message: platformHelper.getPasteFailureMessage(process.platform, { missingTool: true })
      });
      return;
    }

    const runPaste = () => {
      execFile(spec.command, spec.args, { windowsHide: true }, (error) => {
        if (!error && originalClipboard) {
          setTimeout(() => {
            clipboard.writeText(originalClipboard);
          }, 1000);
        }
        store.addEvent('replace', { ok: !error });
        resolve({
          ok: !error,
          message: error
            ? platformHelper.getPasteFailureMessage(process.platform, { missingTool: false })
            : '已尝试覆盖原文本。'
        });
      });
    };

    if (spec.delayMs > 0) {
      setTimeout(runPaste, spec.delayMs);
    } else {
      runPaste();
    }
  });
}

app.whenReady().then(() => {
  const userDataPath = app.getPath('userData');
  store.init(userDataPath);
  dictionary.initExternalDictionaries(userDataPath);
  speech.getVoicePackStatus(userDataPath);
  createWindow();

  // Warm the default offline Piper neural voice model shortly after window paint so the very first click plays instantly.
  setTimeout(() => {
    speech.prewarmSpeech({
      settings: store.getSettings(),
      userDataPath
    }).catch(() => {});
  }, 600);

  try {
    const registered = globalShortcut.register('CommandOrControl+Shift+L', showQuickTranslate);
    if (!registered) {
      console.warn('LinguaFlow: Failed to register global shortcut CommandOrControl+Shift+L (may be occupied or unsupported on current desktop session).');
    }
  } catch (error) {
    console.warn('LinguaFlow: Global shortcut registration error:', error && error.message ? error.message : error);
  }

  app.on('activate', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
      return;
    }
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  voiceInstaller.cancelVoicePackInstall();
  speech.shutdown();
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('set-window-mode', async (_event, mode) => {
  applyWindowMode(mode);
  return { ok: true, mode };
});

ipcMain.handle('resize-quick-window', async (_event, contentHeight) => {
  resizeQuickWindow(contentHeight);
  return { ok: true };
});

ipcMain.handle('hide-window', async () => {
  speech.stopSpeaking();
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.hide();
  return { ok: true };
});

ipcMain.handle('generate', async (event, payload) => {
  const safePayload = payload || {};
  const settings = store.getSettings();
  const requestId = safePayload.requestId || '';
  const result = await translator.generate(safePayload, settings, {
    cache: {
      buildKey: store.buildTranslationCacheKey,
      get: store.getCachedTranslation,
      set: store.setCachedTranslation
    },
    onStream: requestId
      ? (chunk) => {
        if (!event.sender.isDestroyed()) {
          event.sender.send('generate-stream', { requestId, ...chunk });
        }
      }
      : undefined
  });

  if (result.tokenSource === 'local_dict') store.recordTokenMetric('localDictHits');
  else if (result.tokenSource === 'local_cache') store.recordTokenMetric('cacheHits');
  else if (result.tokenSource === 'direct_skip') store.recordTokenMetric('directSkipHits');
  else if (result.tokenSource === 'ai') store.recordTokenMetric('aiCalls');

  const sourceType = safePayload.sourceType || result.mode || 'quick_translate';
  const record = store.createGenerationRecord({
    sourceType,
    inputText: result.inputText || safePayload.inputText || '',
    outputText: result.outputText || result.translatedForeign || '',
    ideaText: result.ideaText || '',
    polishedChinese: result.polishedChinese || '',
    translatedForeign: result.translatedForeign || result.outputText || '',
    targetLanguage: result.targetLanguage,
    detectedLanguage: result.detectedLanguage,
    scene: result.scene || safePayload.scene || '',
    tone: result.tone || safePayload.tone || settings.defaultTone,
    provider: result.provider
  });

  store.addEvent('generate', {
    sourceType,
    provider: result.provider,
    tokenSource: result.tokenSource || '',
    isFallback: Boolean(result.isFallback)
  });
  return { result, record };
});

ipcMain.handle('get-clipboard-text', async () => clipboard.readText());

ipcMain.handle('copy-text', async (_event, text) => {
  clipboard.writeText(text || '');
  store.addEvent('copy', {});
  return { ok: true };
});

ipcMain.handle('paste-text', async (_event, text) => pasteTextToPreviousApp(text || ''));
ipcMain.handle('speak-text', async (_event, payload) => speech.speakText({
  ...(payload || {}),
  settings: store.getSettings(),
  userDataPath: app.getPath('userData')
}));
ipcMain.handle('synthesize-speech', async (_event, payload) => speech.synthesizeSpeech({
  ...(payload || {}),
  settings: store.getSettings(),
  userDataPath: app.getPath('userData')
}));
ipcMain.handle('prewarm-speech', async (_event, payload) => speech.prewarmSpeech({
  ...(payload || {}),
  settings: store.getSettings(),
  userDataPath: app.getPath('userData')
}));
ipcMain.handle('stop-speaking', async () => speech.stopSpeaking());
ipcMain.handle('get-voice-pack-status', async () => ({
  ...speech.getVoicePackStatus(app.getPath('userData')),
  installing: voiceInstaller.isInstallRunning()
}));
ipcMain.handle('install-voice-packs', async (event) => {
  const userDataPath = app.getPath('userData');
  const outcome = await voiceInstaller.installEnglishVoicePacks(userDataPath, {
    onProgress: (info) => {
      if (!event.sender.isDestroyed()) {
        event.sender.send('voice-pack-progress', info);
      }
    }
  });
  if (outcome && outcome.ok) {
    const updatedSettings = store.updateSettings({ speechEngine: 'piper' });
    speech.prewarmSpeech({ settings: updatedSettings, userDataPath }).catch(() => {});
    return { ...outcome, settings: updatedSettings };
  }
  return outcome;
});
ipcMain.handle('cancel-voice-pack-install', async () => voiceInstaller.cancelVoicePackInstall());
ipcMain.handle('get-token-stats', async () => ({
  ...store.getTokenStats(),
  dictionary: dictionary.getDictionaryStats()
}));
ipcMain.handle('clear-translation-cache', async () => store.clearTranslationCache());
ipcMain.handle('open-local-folder', async (_event, kind) => {
  const userDataPath = app.getPath('userData');
  const folderName = kind === 'dictionaries' ? 'dictionaries' : 'voice-packs';
  const targetDir = path.join(userDataPath, folderName);
  if (kind === 'dictionaries') {
    dictionary.initExternalDictionaries(userDataPath);
  } else {
    speech.getVoicePackStatus(userDataPath);
  }
  const errorMsg = await shell.openPath(targetDir);
  return { ok: !errorMsg, path: targetDir, message: errorMsg || '' };
});

ipcMain.handle('get-settings', async () => store.getSettings());
ipcMain.handle('update-settings', async (_event, patch) => store.updateSettings(patch || {}));
ipcMain.handle('list-corpus-items', async () => store.listCorpusItems());
ipcMain.handle('list-generation-records', async () => store.listGenerationRecords());
ipcMain.handle('list-today-generation-records', async () => store.listTodayGenerationRecords());
ipcMain.handle('store-generation-record', async (_event, id, options) => store.storeGenerationRecord(id, options || {}));
ipcMain.handle('unstore-generation-record', async (_event, id) => store.unstoreGenerationRecord(id));
ipcMain.handle('toggle-favorite-generation', async (_event, id) => store.toggleFavoriteByGeneration(id));
ipcMain.handle('delete-corpus-item', async (_event, id) => store.deleteCorpusItem(id));
ipcMain.handle('update-corpus-favorite', async (_event, id, value) => store.updateCorpusFavorite(id, value));
ipcMain.handle('increment-copy-count', async (_event, id, field) => store.incrementCopyCount(id, field));
