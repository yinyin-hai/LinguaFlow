const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { execFile } = require('child_process');
const speech = require('./speech');

const PIPER_RELEASE_TAG = '2023.11.14-2';

function resolveEngineAsset(platform = process.platform, arch = process.arch) {
  let fileName = '';
  let archiveType = 'tar.gz';
  let label = '离线语音引擎 (Piper)';

  if (platform === 'win32') {
    fileName = 'piper_windows_amd64.zip';
    archiveType = 'zip';
    label = '离线语音引擎 (Piper · Windows)';
  } else if (platform === 'darwin') {
    fileName = arch === 'arm64' ? 'piper_macos_aarch64.tar.gz' : 'piper_macos_x64.tar.gz';
    archiveType = 'tar.gz';
    label = arch === 'arm64' ? '离线语音引擎 (Piper · macOS ARM)' : '离线语音引擎 (Piper · macOS Intel)';
  } else if (platform === 'linux') {
    if (arch === 'arm64') {
      fileName = 'piper_linux_aarch64.tar.gz';
      label = '离线语音引擎 (Piper · Linux ARM64)';
    } else if (arch === 'arm') {
      fileName = 'piper_linux_armv7l.tar.gz';
      label = '离线语音引擎 (Piper · Linux ARMv7)';
    } else if (arch === 'x64') {
      fileName = 'piper_linux_x86_64.tar.gz';
      label = '离线语音引擎 (Piper · Linux x64)';
    }
  }

  if (!fileName) return null;

  return {
    id: 'piper_engine',
    label,
    fileName,
    archiveType,
    minBytes: 1024 * 1024,
    urls: [
      `https://github.com/rhasspy/piper/releases/download/${PIPER_RELEASE_TAG}/${fileName}`,
      `https://sourceforge.net/projects/piper-tts.mirror/files/${PIPER_RELEASE_TAG}/${fileName}/download`
    ]
  };
}

function buildDefaultManifest(platform = process.platform, arch = process.arch) {
  return {
    engine: resolveEngineAsset(platform, arch),
    voices: [
      {
        id: 'en_US_model',
        locale: 'en-US',
        label: '美式英语神经语音 (Lessac)',
        fileName: 'en_US-lessac-medium.onnx',
        minBytes: 1024 * 1024,
        urls: [
          'https://hf-mirror.com/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/lessac/medium/en_US-lessac-medium.onnx?download=true',
          'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/lessac/medium/en_US-lessac-medium.onnx?download=true'
        ]
      },
      {
        id: 'en_US_config',
        locale: 'en-US',
        label: '美式英语语音配置',
        fileName: 'en_US-lessac-medium.onnx.json',
        minBytes: 100,
        urls: [
          'https://hf-mirror.com/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/lessac/medium/en_US-lessac-medium.onnx.json?download=true',
          'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/lessac/medium/en_US-lessac-medium.onnx.json?download=true'
        ]
      },
      {
        id: 'en_GB_model',
        locale: 'en-GB',
        label: '英式英语神经语音 (Cori)',
        fileName: 'en_GB-cori-medium.onnx',
        minBytes: 1024 * 1024,
        urls: [
          'https://hf-mirror.com/rhasspy/piper-voices/resolve/v1.0.0/en/en_GB/cori/medium/en_GB-cori-medium.onnx?download=true',
          'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_GB/cori/medium/en_GB-cori-medium.onnx?download=true'
        ]
      },
      {
        id: 'en_GB_config',
        locale: 'en-GB',
        label: '英式英语语音配置',
        fileName: 'en_GB-cori-medium.onnx.json',
        minBytes: 100,
        urls: [
          'https://hf-mirror.com/rhasspy/piper-voices/resolve/v1.0.0/en/en_GB/cori/medium/en_GB-cori-medium.onnx.json?download=true',
          'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_GB/cori/medium/en_GB-cori-medium.onnx.json?download=true'
        ]
      }
    ]
  };
}

const DEFAULT_MANIFEST = buildDefaultManifest();

let activeInstallState = {
  running: false,
  canceled: false,
  abortCurrent: null
};

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (_error) {
    // Ignore cleanup errors.
  }
}

function getElectronNet() {
  try {
    const electron = require('electron');
    if (electron && electron.net && typeof electron.net.request === 'function') {
      return electron.net;
    }
  } catch (_error) {
    // Running outside Electron (e.g. Node unit tests).
  }
  return null;
}

function downloadWithElectronNet(electronNet, url, destPartPath, onBytes, registerAbort) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let receivedBytes = 0;
    let totalBytes = 0;
    let fileStream = null;
    let inactivityTimer = null;

    const cleanup = () => {
      if (inactivityTimer) {
        clearTimeout(inactivityTimer);
        inactivityTimer = null;
      }
      if (fileStream) {
        try { fileStream.destroy(); } catch (_error) {}
        fileStream = null;
      }
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      safeUnlink(destPartPath);
      reject(err);
    };

    const req = electronNet.request({ method: 'GET', url });
    req.setHeader('User-Agent', 'LinguaFlow/1.0');

    const bumpTimeout = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        try { req.abort(); } catch (_error) {}
        fail(new Error('下载超时，正在尝试备用源或请检查网络。'));
      }, 25000);
    };
    bumpTimeout();

    if (registerAbort) {
      registerAbort(() => {
        try { req.abort(); } catch (_error) {}
        fail(new Error('已取消下载。'));
      });
    }

    req.on('response', (res) => {
      bumpTimeout();
      const status = Number(res.statusCode || 0);
      if (status < 200 || status >= 300) {
        fail(new Error(`下载源返回 HTTP ${status}`));
        return;
      }

      const contentLenHeader = res.headers['content-length'];
      totalBytes = Number(Array.isArray(contentLenHeader) ? contentLenHeader[0] : contentLenHeader) || 0;
      fileStream = fs.createWriteStream(destPartPath);
      fileStream.on('error', (err) => fail(new Error(`写入本地文件失败：${err.message}`)));

      res.on('data', (chunk) => {
        if (settled) return;
        bumpTimeout();
        receivedBytes += chunk.length;
        fileStream.write(chunk);
        if (onBytes) onBytes(receivedBytes, totalBytes);
      });

      res.on('end', () => {
        if (settled) return;
        if (inactivityTimer) {
          clearTimeout(inactivityTimer);
          inactivityTimer = null;
        }
        fileStream.end(() => {
          if (settled) return;
          settled = true;
          fileStream = null;
          resolve({ bytes: receivedBytes, totalBytes });
        });
      });

      res.on('error', (err) => fail(new Error(`网络流中断：${err.message}`)));
    });

    req.on('error', (err) => fail(new Error(`网络连接失败：${err.message}`)));
    req.end();
  });
}

function downloadWithNodeHttp(url, destPartPath, onBytes, registerAbort, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 8) {
      reject(new Error('下载重定向次数过多。'));
      return;
    }

    let settled = false;
    let receivedBytes = 0;
    let totalBytes = 0;
    let fileStream = null;

    const cleanup = () => {
      if (fileStream) {
        try { fileStream.destroy(); } catch (_error) {}
        fileStream = null;
      }
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      safeUnlink(destPartPath);
      reject(err);
    };

    const parsed = new URL(url);
    const client = parsed.protocol === 'http:' ? http : https;
    const req = client.get({
      hostname: parsed.hostname,
      port: parsed.port || undefined,
      path: `${parsed.pathname}${parsed.search}`,
      headers: { 'User-Agent': 'LinguaFlow/1.0' }
    }, (res) => {
      const status = Number(res.statusCode || 0);
      if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
        res.resume();
        const nextUrl = new URL(res.headers.location, url).toString();
        settled = true;
        downloadWithNodeHttp(nextUrl, destPartPath, onBytes, registerAbort, redirectCount + 1)
          .then(resolve)
          .catch(reject);
        return;
      }

      if (status < 200 || status >= 300) {
        res.resume();
        fail(new Error(`下载源返回 HTTP ${status}`));
        return;
      }

      totalBytes = Number(res.headers['content-length']) || 0;
      fileStream = fs.createWriteStream(destPartPath);
      fileStream.on('error', (err) => fail(new Error(`写入本地文件失败：${err.message}`)));

      res.on('data', (chunk) => {
        if (settled) return;
        receivedBytes += chunk.length;
        fileStream.write(chunk);
        if (onBytes) onBytes(receivedBytes, totalBytes);
      });

      res.on('end', () => {
        if (settled) return;
        fileStream.end(() => {
          if (settled) return;
          settled = true;
          fileStream = null;
          resolve({ bytes: receivedBytes, totalBytes });
        });
      });

      res.on('error', (err) => fail(new Error(`网络流中断：${err.message}`)));
    });

    req.setTimeout(25000, () => {
      req.destroy(new Error('下载连接超时。'));
    });

    if (registerAbort) {
      registerAbort(() => {
        req.destroy(new Error('已取消下载。'));
        fail(new Error('已取消下载。'));
      });
    }

    req.on('error', (err) => fail(new Error(`网络连接失败：${err.message}`)));
  });
}

async function downloadFromMirrors(urls, destPath, minBytes, onBytes, options = {}) {
  const partPath = `${destPath}.part`;
  const electronNet = options.useNodeHttp ? null : getElectronNet();
  let lastError = null;

  for (const url of urls) {
    if (activeInstallState.canceled) {
      throw new Error('已取消下载。');
    }
    safeUnlink(partPath);
    try {
      const registerAbort = (abortFn) => {
        activeInstallState.abortCurrent = abortFn;
      };
      const result = electronNet
        ? await downloadWithElectronNet(electronNet, url, partPath, onBytes, registerAbort)
        : await downloadWithNodeHttp(url, partPath, onBytes, registerAbort);

      activeInstallState.abortCurrent = null;
      if (activeInstallState.canceled) {
        safeUnlink(partPath);
        throw new Error('已取消下载。');
      }

      const stat = fs.existsSync(partPath) ? fs.statSync(partPath) : null;
      if (!stat || stat.size < (minBytes || 1)) {
        safeUnlink(partPath);
        throw new Error('下载文件不完整，尝试下一个下载源。');
      }

      if (fs.existsSync(destPath)) safeUnlink(destPath);
      fs.renameSync(partPath, destPath);
      return result;
    } catch (error) {
      activeInstallState.abortCurrent = null;
      safeUnlink(partPath);
      lastError = error;
      if (activeInstallState.canceled) throw error;
    }
  }

  throw lastError || new Error('所有下载源均连接失败，请检查网络连接。');
}

function finalizeUnixPermissions(userDataPath) {
  if (process.platform === 'win32') return Promise.resolve();
  const status = speech.getVoicePackStatus(userDataPath);
  if (status.binaryPath && fs.existsSync(status.binaryPath)) {
    try {
      fs.chmodSync(status.binaryPath, 0o755);
    } catch (_error) {
      // Ignore chmod errors.
    }
  }
  if (process.platform === 'darwin' && status.binaryPath) {
    const piperDir = path.dirname(status.binaryPath);
    return new Promise((resolve) => {
      execFile('xattr', ['-dr', 'com.apple.quarantine', piperDir], () => resolve());
    });
  }
  return Promise.resolve();
}

function extractArchive(archivePath, destDir, archiveType) {
  const isTarGz = archiveType === 'tar.gz' || String(archivePath).toLowerCase().endsWith('.tar.gz');

  return new Promise((resolve, reject) => {
    if (isTarGz) {
      execFile('tar', ['-xzf', archivePath, '-C', destDir], { windowsHide: true }, (error, _stdout, stderr) => {
        if (error) {
          reject(new Error(`解压语音引擎失败：${(stderr || error.message).slice(0, 140)}`));
          return;
        }
        resolve();
      });
      return;
    }

    if (process.platform === 'win32') {
      const script = '$ProgressPreference = "SilentlyContinue"; Expand-Archive -LiteralPath $env:LINGUAFLOW_ZIP_PATH -DestinationPath $env:LINGUAFLOW_DEST_DIR -Force';
      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], {
        env: {
          ...process.env,
          LINGUAFLOW_ZIP_PATH: archivePath,
          LINGUAFLOW_DEST_DIR: destDir
        },
        windowsHide: true
      }, (error, _stdout, stderr) => {
        if (error) {
          reject(new Error(`解压语音引擎失败：${(stderr || error.message).slice(0, 140)}`));
          return;
        }
        resolve();
      });
      return;
    }

    execFile('unzip', ['-o', archivePath, '-d', destDir], (error, _stdout, stderr) => {
      if (error) {
        reject(new Error(`解压语音引擎失败：${(stderr || error.message).slice(0, 140)}`));
        return;
      }
      resolve();
    });
  });
}

function isInstallRunning() {
  return activeInstallState.running;
}

function cancelVoicePackInstall() {
  if (!activeInstallState.running) {
    return { ok: true, canceled: false };
  }
  activeInstallState.canceled = true;
  if (typeof activeInstallState.abortCurrent === 'function') {
    try {
      activeInstallState.abortCurrent();
    } catch (_error) {
      // Ignore abort errors.
    }
  }
  return { ok: true, canceled: true };
}

async function installEnglishVoicePacks(userDataPath, options = {}) {
  if (activeInstallState.running) {
    return { ok: false, message: '语音包正在下载中，请稍候。' };
  }
  if (!userDataPath) {
    throw new Error('未找到应用数据目录。');
  }

  const manifest = options.manifest || buildDefaultManifest(options.platform || process.platform, options.arch || process.arch);
  const engineAsset = manifest.engine || manifest.engineWin64;
  if (!engineAsset) {
    return {
      ok: false,
      message: `当前系统架构（${process.platform}/${process.arch}）暂无预编译离线包，可在设置中切换为「系统本地语音」或「在线神经语音」。`
    };
  }

  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : () => {};
  const voicePacksDir = path.join(userDataPath, 'voice-packs');
  if (!fs.existsSync(voicePacksDir)) {
    fs.mkdirSync(voicePacksDir, { recursive: true });
  }

  activeInstallState = {
    running: true,
    canceled: false,
    abortCurrent: null
  };

  try {
    const initialStatus = speech.getVoicePackStatus(userDataPath);
    const tasks = [];

    if (!initialStatus.hasBinary) {
      tasks.push({ type: 'engine', item: engineAsset });
    }
    manifest.voices.forEach((voiceFile) => {
      const targetPath = path.join(voicePacksDir, voiceFile.fileName);
      const existsValid = fs.existsSync(targetPath) && fs.statSync(targetPath).size >= (voiceFile.minBytes || 1);
      if (!existsValid) {
        tasks.push({ type: 'voice', item: voiceFile });
      }
    });

    const totalSteps = tasks.length;
    if (totalSteps === 0) {
      await finalizeUnixPermissions(userDataPath);
      const readyStatus = speech.getVoicePackStatus(userDataPath);
      onProgress({
        stage: 'done',
        percent: 100,
        stepIndex: 1,
        totalSteps: 1,
        label: '美式与英式独立神经语音包均已就绪。'
      });
      return { ok: true, alreadyInstalled: true, status: readyStatus };
    }

    for (let i = 0; i < tasks.length; i += 1) {
      if (activeInstallState.canceled) {
        throw new Error('已取消下载。');
      }

      const task = tasks[i];
      const item = task.item;
      const destPath = path.join(voicePacksDir, item.fileName);
      const stepBase = (i / totalSteps) * 100;
      const stepWeight = (1 / totalSteps) * 100;

      onProgress({
        stage: 'downloading',
        stepIndex: i + 1,
        totalSteps,
        percent: Math.round(stepBase),
        label: `正在下载 ${item.label} (${i + 1}/${totalSteps})...`
      });

      let lastEmitTime = 0;
      await downloadFromMirrors(item.urls, destPath, item.minBytes, (received, total) => {
        const now = Date.now();
        if (now - lastEmitTime < 150 && received < total) return;
        lastEmitTime = now;
        const frac = total > 0 ? Math.min(1, received / total) : 0.35;
        const overallPercent = Math.min(99, Math.round(stepBase + frac * stepWeight));
        const mbDone = (received / (1024 * 1024)).toFixed(1);
        const mbTotal = total > 0 ? `/${(total / (1024 * 1024)).toFixed(1)} MB` : ' MB';
        onProgress({
          stage: 'downloading',
          stepIndex: i + 1,
          totalSteps,
          percent: overallPercent,
          label: `正在下载 ${item.label} (${i + 1}/${totalSteps}) · ${mbDone}${mbTotal}`
        });
      }, options);

      if (task.type === 'engine') {
        onProgress({
          stage: 'extracting',
          stepIndex: i + 1,
          totalSteps,
          percent: Math.min(99, Math.round(stepBase + stepWeight * 0.92)),
          label: `正在解压 ${item.label}...`
        });
        await extractArchive(destPath, voicePacksDir, item.archiveType);
        safeUnlink(destPath);
        await finalizeUnixPermissions(userDataPath);
      }
    }

    const finalStatus = speech.getVoicePackStatus(userDataPath);
    if (!finalStatus.hasBinary || !finalStatus.models['en-US'] || !finalStatus.models['en-GB']) {
      throw new Error('语音包文件校验未通过，请重试安装。');
    }

    onProgress({
      stage: 'done',
      stepIndex: totalSteps,
      totalSteps,
      percent: 100,
      label: '美式与英式神经语音包安装完成！'
    });

    return { ok: true, alreadyInstalled: false, status: finalStatus };
  } catch (error) {
    const canceled = activeInstallState.canceled || /取消/.test(error && error.message || '');
    onProgress({
      stage: canceled ? 'canceled' : 'error',
      percent: 0,
      label: canceled ? '已取消下载。' : (error && error.message ? error.message : '语音包下载失败。')
    });
    return {
      ok: false,
      canceled,
      message: canceled ? '已取消下载。' : (error && error.message ? error.message : '语音包下载失败。')
    };
  } finally {
    activeInstallState = {
      running: false,
      canceled: false,
      abortCurrent: null
    };
  }
}

module.exports = {
  DEFAULT_MANIFEST,
  resolveEngineAsset,
  buildDefaultManifest,
  installEnglishVoicePacks,
  cancelVoicePackInstall,
  isInstallRunning,
  extractArchive
};
