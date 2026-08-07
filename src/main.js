const { app, BrowserWindow, clipboard, globalShortcut, ipcMain, nativeTheme, screen } = require('electron');
const path = require('path');
const { execFile } = require('child_process');
const translator = require('./translator');
const store = require('./storage');

let mainWindow;

const WINDOW_SIZE = {
  quick: { width: 432, height: 290 },
  assistant: { width: 432, height: 660 }
};

const QUICK_WINDOW_LIMITS = {
  minHeight: 290,
  maxHeight: 520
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
  if (!mainWindow) return;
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
  if (!mainWindow) return;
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
  mainWindow.once('ready-to-show', () => {
    applyWindowMode('quick', { center: true });
    mainWindow.show();
    mainWindow.focus();
    mainWindow.webContents.send('app-open', { mode: 'quick' });
  });
}

function copySelectedTextFromForegroundApp() {
  return new Promise((resolve) => {
    const originalClipboard = clipboard.readText();
    const sentinel = `__LINGUAFLOW_SELECTION_SENTINEL_${Date.now()}__`;

    if (process.platform !== 'win32') {
      resolve({ text: '', hasSelectedText: false });
      return;
    }

    clipboard.writeText(sentinel);
    const command = [
      'Add-Type -AssemblyName System.Windows.Forms',
      'Start-Sleep -Milliseconds 80',
      "[System.Windows.Forms.SendKeys]::SendWait('^c')"
    ].join('; ');

    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', command], () => {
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
  });
}

async function showQuickTranslate() {
  if (!mainWindow) return;
  const result = await copySelectedTextFromForegroundApp();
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

    if (mainWindow) mainWindow.hide();

    if (process.platform !== 'win32') {
      resolve({ ok: false, message: '当前自动替换仅实现了 Windows MVP。内容已复制到剪贴板。' });
      return;
    }

    const command = [
      'Add-Type -AssemblyName System.Windows.Forms',
      'Start-Sleep -Milliseconds 150',
      "[System.Windows.Forms.SendKeys]::SendWait('^v')"
    ].join('; ');

    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', command], (error) => {
      setTimeout(() => {
        if (originalClipboard) clipboard.writeText(originalClipboard);
      }, 1000);
      store.addEvent('replace', { ok: !error });
      resolve({
        ok: !error,
        message: error ? '自动替换失败，内容已保留在剪贴板。' : '已尝试覆盖原文本。'
      });
    });
  });
}

app.whenReady().then(() => {
  store.init(app.getPath('userData'));
  createWindow();
  globalShortcut.register('CommandOrControl+Shift+L', showQuickTranslate);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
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

ipcMain.handle('generate', async (_event, payload) => {
  const settings = store.getSettings();
  const result = await translator.generate(payload || {}, settings);
  const sourceType = payload.sourceType || result.mode || 'quick_translate';
  const record = store.createGenerationRecord({
    sourceType,
    inputText: result.inputText || payload.inputText || '',
    outputText: result.outputText || result.translatedForeign || '',
    ideaText: result.ideaText || '',
    polishedChinese: result.polishedChinese || '',
    translatedForeign: result.translatedForeign || result.outputText || '',
    targetLanguage: result.targetLanguage,
    detectedLanguage: result.detectedLanguage,
    scene: result.scene || payload.scene || '',
    tone: result.tone || payload.tone || settings.defaultTone,
    provider: result.provider
  });

  store.addEvent('generate', { sourceType, provider: result.provider });
  return { result, record };
});

ipcMain.handle('get-clipboard-text', async () => clipboard.readText());

ipcMain.handle('copy-text', async (_event, text) => {
  clipboard.writeText(text || '');
  store.addEvent('copy', {});
  return { ok: true };
});

ipcMain.handle('paste-text', async (_event, text) => pasteTextToPreviousApp(text || ''));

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
