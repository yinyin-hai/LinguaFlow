const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { execFile, execFileSync, spawn } = require('child_process');

const BASE_LANGUAGE_LOCALE_MAP = {
  '中文': 'zh-CN',
  '美式英语': 'en-US',
  '英式英语': 'en-GB',
  '韩文': 'ko-KR',
  '韩语': 'ko-KR',
  '日语': 'ja-JP',
  '日文': 'ja-JP',
  '法语': 'fr-FR',
  '法文': 'fr-FR',
  '德语': 'de-DE',
  '德文': 'de-DE'
};

const MACOS_VOICE_CANDIDATES = {
  'en-US': ['Samantha', 'Alex', 'Nicky', 'Allison'],
  'en-GB': ['Daniel', 'Serena', 'Kate', 'Oliver'],
  'zh-CN': ['Tingting', 'Ting-Ting', 'Meijia', 'Sinji'],
  'ja-JP': ['Kyoko', 'Otoya'],
  'ko-KR': ['Yuna'],
  'fr-FR': ['Thomas', 'Amelie', 'Audrey'],
  'de-DE': ['Anna', 'Markus']
};

const LINUX_ESPEAK_LANG_MAP = {
  'en-US': 'en-us',
  'en-GB': 'en-gb',
  'zh-CN': 'cmn',
  'ja-JP': 'ja',
  'ko-KR': 'ko',
  'fr-FR': 'fr',
  'de-DE': 'de'
};

let activeProcess = null;
let activePlaybackId = 0;
let cachedLinuxPlayer = null;
let cachedLinuxTts = null;
let cachedMacVoices = null;

const PIPER_WORKER_IDLE_MS = 180000;
const PIPER_MAX_WORKERS = 2;
const TTS_CACHE_MAX_FILES = 250;
const warmPiperWorkers = new Map();
const inFlightSynthesis = new Map();

function commandExists(cmd) {
  try {
    const checker = process.platform === 'win32' ? 'where' : 'which';
    execFileSync(checker, [cmd], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch (_error) {
    return false;
  }
}

function detectLinuxWavPlayer(probe = commandExists) {
  if (probe('pw-play')) return { cmd: 'pw-play', buildArgs: (wav) => [wav] };
  if (probe('paplay')) return { cmd: 'paplay', buildArgs: (wav) => [wav] };
  if (probe('aplay')) return { cmd: 'aplay', buildArgs: (wav) => ['-q', wav] };
  if (probe('ffplay')) return { cmd: 'ffplay', buildArgs: (wav) => ['-nodisp', '-autoexit', '-loglevel', 'quiet', wav] };
  return null;
}

function detectLinuxSystemTts(probe = commandExists) {
  if (probe('spd-say')) return 'spd-say';
  if (probe('espeak-ng')) return 'espeak-ng';
  if (probe('espeak')) return 'espeak';
  return '';
}

function pickMacOsVoice(locale, installedVoices) {
  const candidates = MACOS_VOICE_CANDIDATES[locale] || MACOS_VOICE_CANDIDATES['en-US'];
  if (!Array.isArray(installedVoices) || !installedVoices.length) {
    return '';
  }
  const lowerMap = new Map(installedVoices.map((name) => [String(name).toLowerCase(), name]));
  for (const candidate of candidates) {
    if (lowerMap.has(candidate.toLowerCase())) {
      return lowerMap.get(candidate.toLowerCase());
    }
  }
  return '';
}

function getMacInstalledVoices() {
  if (cachedMacVoices !== null) return cachedMacVoices;
  if (process.platform !== 'darwin') {
    cachedMacVoices = [];
    return cachedMacVoices;
  }
  try {
    const out = execFileSync('say', ['-v', '?'], { encoding: 'utf8' });
    cachedMacVoices = out
      .split(/\r?\n/)
      .map((line) => {
        const match = /^([A-Za-z0-9\s\-()]+?)\s+[a-z]{2}[_-][A-Z]{2}\s+#/.exec(line);
        return match ? match[1].trim() : '';
      })
      .filter(Boolean);
  } catch (_error) {
    cachedMacVoices = [];
  }
  return cachedMacVoices;
}

function mapLanguageToLocale(language, fallbackLocale, englishAccent = 'en-US') {
  const key = String(language || '').trim();
  const normalizedAccent = englishAccent === 'en-GB' ? 'en-GB' : 'en-US';
  if (key === '英文' || key === '英语') {
    return normalizedAccent;
  }
  if (BASE_LANGUAGE_LOCALE_MAP[key]) {
    return BASE_LANGUAGE_LOCALE_MAP[key];
  }
  if (fallbackLocale && /^[a-z]{2}(-[A-Z]{2})?$/i.test(String(fallbackLocale).trim())) {
    return String(fallbackLocale).trim();
  }
  return normalizedAccent;
}

function mapRateToSapi(rate) {
  const num = Number(rate);
  if (!Number.isFinite(num)) return 0;
  if (num <= 0.8) return -3;
  if (num >= 1.2) return 2;
  return 0;
}

function buildWindowsSpeechScript() {
  return [
    'Add-Type -AssemblyName System.Speech',
    '$text = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($env:LINGUAFLOW_TTS_B64))',
    '$targetLang = $env:LINGUAFLOW_TTS_LANG',
    '$preferredVoice = $env:LINGUAFLOW_TTS_VOICE',
    '$sapiRate = 0',
    'try { $sapiRate = [int]$env:LINGUAFLOW_TTS_RATE } catch {}',
    '$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer',
    'try {',
    '  $voices = @($synth.GetInstalledVoices() | Where-Object { $_.Enabled })',
    '  $selected = $null',
    '  if ($preferredVoice -and $voices.Count -gt 0) {',
    '    $selected = $voices | Where-Object { $_.VoiceInfo.Name -eq $preferredVoice } | Select-Object -First 1',
    '  }',
    '  if (-not $selected -and $targetLang -and $voices.Count -gt 0) {',
    '    $lower = $targetLang.ToLower()',
    '    $prefix = ($lower -split "-")[0]',
    '    $selected = $voices | Where-Object { $_.VoiceInfo.Culture.Name.ToLower() -eq $lower } | Select-Object -First 1',
    '    if (-not $selected) { $selected = $voices | Where-Object { $_.VoiceInfo.Culture.TwoLetterISOLanguageName.ToLower() -eq $prefix } | Select-Object -First 1 }',
    '  }',
    '  if ($selected) { $synth.SelectVoice($selected.VoiceInfo.Name) }',
    '} catch {}',
    '$synth.Rate = $sapiRate',
    '$synth.Speak($text)',
    '$synth.Dispose()'
  ].join('; ');
}

function buildWindowsWavPlayerScript() {
  return [
    '$player = New-Object System.Media.SoundPlayer $env:LINGUAFLOW_WAV_PATH',
    '$player.PlaySync()',
    '$player.Dispose()'
  ].join('; ');
}

function ensureDir(dirPath) {
  if (!dirPath) return '';
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  } catch (_error) {
    // Ignore directory creation errors.
  }
  return dirPath;
}

function inferModelLocale(fileName) {
  const lower = String(fileName || '').toLowerCase();
  if (lower.includes('en_us') || lower.includes('en-us')) return 'en-US';
  if (lower.includes('en_gb') || lower.includes('en-gb')) return 'en-GB';
  if (lower.includes('zh_cn') || lower.includes('zh-cn')) return 'zh-CN';
  if (lower.includes('ja_jp') || lower.includes('ja-jp')) return 'ja-JP';
  if (lower.includes('ko_kr') || lower.includes('ko-kr')) return 'ko-KR';
  if (lower.includes('fr_fr') || lower.includes('fr-fr')) return 'fr-FR';
  if (lower.includes('de_de') || lower.includes('de-de')) return 'de-DE';
  return '';
}

function findPiperBinary(dir) {
  if (!dir || !fs.existsSync(dir)) return '';
  const binaryName = process.platform === 'win32' ? 'piper.exe' : 'piper';
  const candidates = [
    path.join(dir, 'piper', binaryName),
    path.join(dir, binaryName)
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return '';
}

function getVoicePackStatus(userDataPath) {
  const dir = userDataPath ? ensureDir(path.join(userDataPath, 'voice-packs')) : '';
  const binaryPath = findPiperBinary(dir);
  const hasBinary = Boolean(binaryPath);
  const binaryDir = binaryPath ? path.dirname(binaryPath) : '';
  const espeakCandidate = binaryDir ? path.join(binaryDir, 'espeak-ng-data') : '';
  const espeakDataDir = (espeakCandidate && fs.existsSync(espeakCandidate)) ? espeakCandidate : '';
  const models = {};

  const searchDirs = [dir, binaryDir].filter((item, idx, arr) => item && fs.existsSync(item) && arr.indexOf(item) === idx);
  searchDirs.forEach((scanDir) => {
    try {
      const files = fs.readdirSync(scanDir);
      files
        .filter((name) => name.toLowerCase().endsWith('.onnx'))
        .forEach((name) => {
          const locale = inferModelLocale(name);
          const fullModelPath = path.join(scanDir, name);
          const fullConfigPath = `${fullModelPath}.json`;
          if (
            locale
            && !models[locale]
            && fs.existsSync(fullConfigPath)
            && fs.statSync(fullModelPath).size > 0
            && fs.statSync(fullConfigPath).size > 0
          ) {
            models[locale] = fullModelPath;
          }
        });
    } catch (_error) {
      // Ignore directory read failure.
    }
  });

  const installedLocales = Object.keys(models);
  const hasUs = Boolean(models['en-US']);
  const hasUk = Boolean(models['en-GB']);

  return {
    dir,
    binaryPath,
    espeakDataDir,
    hasBinary,
    models,
    installedLocales,
    hasUs,
    hasUk,
    readyForEnglish: Boolean(hasBinary && hasUs && hasUk)
  };
}

function playWavFile(wavPath, playbackId) {
  return new Promise((resolve, reject) => {
    let command = '';
    let args = [];
    const env = { ...process.env, LINGUAFLOW_WAV_PATH: wavPath };

    if (process.platform === 'win32') {
      command = 'powershell.exe';
      args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', buildWindowsWavPlayerScript()];
    } else if (process.platform === 'darwin') {
      command = 'afplay';
      args = [wavPath];
    } else {
      if (cachedLinuxPlayer === null) {
        cachedLinuxPlayer = detectLinuxWavPlayer();
      }
      if (!cachedLinuxPlayer) {
        reject(new Error('未检测到 Linux 音频播放器（pw-play / paplay / aplay / ffplay），请安装 PipeWire 或 ALSA 工具包。'));
        return;
      }
      command = cachedLinuxPlayer.cmd;
      args = cachedLinuxPlayer.buildArgs(wavPath);
    }

    const child = execFile(command, args, { env, windowsHide: true }, (error) => {
      if (activeProcess === child) activeProcess = null;
      if (playbackId !== activePlaybackId) {
        resolve({ ok: true, stopped: true });
        return;
      }
      if (error) {
        reject(new Error('音频播放失败，请检查系统音频输出设备。'));
        return;
      }
      resolve({ ok: true });
    });

    activeProcess = child;
  });
}

function buildPiperSpawnEnv(cwd, platform = process.platform, baseEnv = process.env) {
  const env = { ...baseEnv };
  if (platform === 'linux') {
    env.LD_LIBRARY_PATH = env.LD_LIBRARY_PATH ? `${cwd}:${env.LD_LIBRARY_PATH}` : cwd;
  } else if (platform === 'darwin') {
    env.DYLD_LIBRARY_PATH = env.DYLD_LIBRARY_PATH ? `${cwd}:${env.DYLD_LIBRARY_PATH}` : cwd;
  }
  return env;
}

function toPosixRelative(fromDir, targetPath) {
  const rel = path.relative(fromDir, targetPath) || targetPath;
  return rel.replace(/\\/g, '/');
}

function trimAudioCache(cacheDir, maxFiles = TTS_CACHE_MAX_FILES) {
  if (!cacheDir || !fs.existsSync(cacheDir)) return;
  try {
    const entries = fs.readdirSync(cacheDir)
      .filter((name) => name.endsWith('.wav'))
      .map((name) => {
        const fullPath = path.join(cacheDir, name);
        const stat = fs.statSync(fullPath);
        return { fullPath, mtimeMs: stat.mtimeMs };
      });
    if (entries.length <= maxFiles) return;
    entries
      .sort((a, b) => a.mtimeMs - b.mtimeMs)
      .slice(0, entries.length - maxFiles)
      .forEach((entry) => {
        try {
          fs.unlinkSync(entry.fullPath);
        } catch (_error) {
          // Ignore locked cache file removal errors.
        }
      });
  } catch (_error) {
    // Ignore cache cleanup errors.
  }
}

function disposeWarmWorker(workerKey) {
  const worker = warmPiperWorkers.get(workerKey);
  if (!worker) return;
  warmPiperWorkers.delete(workerKey);
  if (worker.idleTimer) {
    clearTimeout(worker.idleTimer);
    worker.idleTimer = null;
  }
  worker.disposed = true;
  if (worker.current && worker.current.timer) {
    clearTimeout(worker.current.timer);
  }
  const err = new Error('Piper 常驻进程已释放。');
  if (worker.current) {
    const cur = worker.current;
    worker.current = null;
    cur.reject(err);
  }
  while (worker.queue.length) {
    const item = worker.queue.shift();
    item.reject(err);
  }
  if (worker.proc) {
    const proc = worker.proc;
    worker.proc = null;
    try {
      proc.stdin.end();
    } catch (_error) {
      // Ignore stdin close error.
    }
    try {
      proc.kill();
    } catch (_error) {
      // Ignore already exited child process.
    }
  }
}

function evictExcessWorkers(keepKey) {
  while (warmPiperWorkers.size >= PIPER_MAX_WORKERS) {
    let oldestKey = '';
    let oldestTime = Infinity;
    for (const [key, worker] of warmPiperWorkers.entries()) {
      if (key === keepKey || worker.current || worker.queue.length) continue;
      if (worker.lastUsedAt < oldestTime) {
        oldestTime = worker.lastUsedAt;
        oldestKey = key;
      }
    }
    if (!oldestKey) break;
    disposeWarmWorker(oldestKey);
  }
}

function scheduleWorkerIdleDispose(worker) {
  if (worker.idleTimer) {
    clearTimeout(worker.idleTimer);
    worker.idleTimer = null;
  }
  if (worker.disposed || worker.current || worker.queue.length) return;
  worker.idleTimer = setTimeout(() => {
    if (!worker.current && !worker.queue.length) {
      disposeWarmWorker(worker.key);
    }
  }, worker.idleMs);
  if (typeof worker.idleTimer.unref === 'function') {
    worker.idleTimer.unref();
  }
}

function getOrSpawnWarmPiperWorker({ binaryPath, espeakDataDir, modelPath, cacheDir, rate = 1, idleMs = PIPER_WORKER_IDLE_MS, spawnProcess = spawn }) {
  const lengthScale = rate <= 0.8 ? '1.32' : (rate >= 1.2 ? '0.82' : '1.0');
  const workerKey = `${binaryPath}|${modelPath}|${lengthScale}`;
  const existing = warmPiperWorkers.get(workerKey);
  if (existing && !existing.disposed && existing.proc && existing.proc.exitCode === null && !existing.proc.killed) {
    existing.lastUsedAt = Date.now();
    return existing;
  }
  if (existing) {
    disposeWarmWorker(workerKey);
  }

  evictExcessWorkers(workerKey);

  const cwd = path.dirname(binaryPath);
  const relModel = toPosixRelative(cwd, modelPath);
  const relConfig = toPosixRelative(cwd, `${modelPath}.json`);
  const relCacheDir = toPosixRelative(cwd, cacheDir || cwd);
  const args = [
    '--model', relModel,
    '--config', relConfig,
    '--length_scale', lengthScale,
    '--json-input',
    '--output_dir', relCacheDir
  ];
  if (espeakDataDir) {
    args.push('--espeak_data', toPosixRelative(cwd, espeakDataDir));
  }

  const proc = spawnProcess(binaryPath, args, {
    cwd,
    env: buildPiperSpawnEnv(cwd),
    windowsHide: true
  });

  const worker = {
    key: workerKey,
    cwd,
    proc,
    pid: proc.pid,
    queue: [],
    current: null,
    stdoutBuffer: '',
    stderrTail: '',
    disposed: false,
    idleMs,
    idleTimer: null,
    lastUsedAt: Date.now()
  };

  const pumpNext = () => {
    if (worker.disposed || worker.current || !worker.queue.length) {
      scheduleWorkerIdleDispose(worker);
      return;
    }
    const next = worker.queue.shift();
    if (fs.existsSync(next.outWavPath) && fs.statSync(next.outWavPath).size > 44) {
      next.resolve(next.outWavPath);
      pumpNext();
      return;
    }

    worker.current = next;
    worker.lastUsedAt = Date.now();
    if (worker.idleTimer) {
      clearTimeout(worker.idleTimer);
      worker.idleTimer = null;
    }

    const relOut = toPosixRelative(worker.cwd, next.outWavPath);
    const cleanLineText = String(next.text || '').replace(/\r?\n+/g, ' ').trim();
    const payloadLine = `${JSON.stringify({ text: cleanLineText, output_file: relOut })}\n`;

    next.timer = setTimeout(() => {
      if (worker.current === next) {
        const timeoutErr = new Error('离线语音常驻合成超时。');
        disposeWarmWorker(worker.key);
        next.reject(timeoutErr);
      }
    }, 15000);

    try {
      worker.proc.stdin.write(payloadLine, 'utf8');
    } catch (error) {
      clearTimeout(next.timer);
      worker.current = null;
      disposeWarmWorker(worker.key);
      next.reject(error);
    }
  };

  worker.enqueue = (text, outWavPath) => new Promise((resolve, reject) => {
    if (worker.disposed || !worker.proc || worker.proc.exitCode !== null) {
      reject(new Error('离线语音常驻进程不可用。'));
      return;
    }
    worker.queue.push({ text, outWavPath, resolve, reject, timer: null });
    pumpNext();
  });

  proc.stdout.on('data', (chunk) => {
    worker.stdoutBuffer += String(chunk);
    const lines = worker.stdoutBuffer.split(/\r?\n/);
    worker.stdoutBuffer = lines.pop() || '';
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || !worker.current) continue;
      const active = worker.current;
      if (fs.existsSync(active.outWavPath) && fs.statSync(active.outWavPath).size > 44) {
        clearTimeout(active.timer);
        worker.current = null;
        worker.lastUsedAt = Date.now();
        active.resolve(active.outWavPath);
        pumpNext();
      }
    }
  });

  proc.stderr.on('data', (chunk) => {
    worker.stderrTail = `${worker.stderrTail}${String(chunk)}`.slice(-400);
  });

  const handleExit = (reason) => {
    if (worker.disposed) return;
    warmPiperWorkers.delete(worker.key);
    worker.disposed = true;
    if (worker.idleTimer) {
      clearTimeout(worker.idleTimer);
      worker.idleTimer = null;
    }
    const err = new Error(reason || `离线语音常驻进程异常退出：${worker.stderrTail.slice(0, 120)}`);
    if (worker.current) {
      clearTimeout(worker.current.timer);
      const cur = worker.current;
      worker.current = null;
      cur.reject(err);
    }
    while (worker.queue.length) {
      const item = worker.queue.shift();
      item.reject(err);
    }
  };

  proc.on('error', (error) => handleExit(`离线语音常驻进程启动失败：${error.message}`));
  proc.on('close', (code) => handleExit(`离线语音常驻进程退出 (${code})`));

  warmPiperWorkers.set(workerKey, worker);
  scheduleWorkerIdleDispose(worker);
  return worker;
}

function synthesizeWithPiperOneShot(binaryPath, espeakDataDir, modelPath, text, rate, outWavPath, spawnProcess = spawn) {
  return new Promise((resolve, reject) => {
    const cwd = path.dirname(binaryPath);
    const lengthScale = rate <= 0.8 ? '1.32' : (rate >= 1.2 ? '0.82' : '1.0');
    const relModel = toPosixRelative(cwd, modelPath);
    const relConfig = toPosixRelative(cwd, `${modelPath}.json`);
    const relOut = toPosixRelative(cwd, outWavPath);
    const args = ['--model', relModel, '--config', relConfig, '--length_scale', lengthScale, '--output_file', relOut];
    if (espeakDataDir) {
      args.push('--espeak_data', toPosixRelative(cwd, espeakDataDir));
    }

    const child = spawnProcess(binaryPath, args, {
      cwd,
      env: buildPiperSpawnEnv(cwd),
      windowsHide: true
    });
    activeProcess = child;
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += String(chunk); });
    child.on('error', (error) => reject(new Error(`离线语音包启动失败：${error.message}`)));
    child.on('close', (code) => {
      if (activeProcess === child) activeProcess = null;
      if (code === 0 && fs.existsSync(outWavPath) && fs.statSync(outWavPath).size > 44) {
        resolve(outWavPath);
        return;
      }
      reject(new Error(`离线语音包合成失败：${stderr.slice(0, 140) || code}`));
    });
    child.stdin.write(`${text}\n`, 'utf8');
    child.stdin.end();
  });
}

async function synthesizeWithPiper(binaryPath, espeakDataDir, modelPath, text, rate, outWavPath, options = {}) {
  const cacheDir = path.dirname(outWavPath);
  const spawnProcess = options.spawnProcess || spawn;
  if (options.useWarmWorker !== false) {
    try {
      const worker = getOrSpawnWarmPiperWorker({
        binaryPath,
        espeakDataDir,
        modelPath,
        cacheDir,
        rate,
        idleMs: options.idleMs || PIPER_WORKER_IDLE_MS,
        spawnProcess
      });
      await worker.enqueue(text, outWavPath);
      trimAudioCache(cacheDir);
      return outWavPath;
    } catch (_warmError) {
      // Fallback to proven one-shot synthesis if persistent worker fails on a custom build.
    }
  }
  const result = await synthesizeWithPiperOneShot(binaryPath, espeakDataDir, modelPath, text, rate, outWavPath, spawnProcess);
  trimAudioCache(cacheDir);
  return result;
}

async function ensurePiperAudioFile({ userDataPath, locale, text, rate = 1, useWarmWorker = true, idleMs, spawnProcess }) {
  const status = getVoicePackStatus(userDataPath);
  const modelPath = status.models[locale];
  if (!status.hasBinary || !modelPath) {
    return { available: false, wavPath: '', cached: false };
  }
  const cacheDir = ensureDir(path.join(userDataPath, 'tts-cache'));
  const normalizedRate = Number(rate) || 1;
  const hash = crypto.createHash('sha256').update(`piper|${locale}|${normalizedRate}|${text}`).digest('hex').slice(0, 24);
  const wavPath = path.join(cacheDir, `piper_${hash}.wav`);
  if (fs.existsSync(wavPath) && fs.statSync(wavPath).size > 44) {
    return { available: true, wavPath, cached: true };
  }

  const key = `piper|${wavPath}`;
  let pending = inFlightSynthesis.get(key);
  if (!pending) {
    pending = synthesizeWithPiper(
      status.binaryPath,
      status.espeakDataDir,
      modelPath,
      text,
      normalizedRate,
      wavPath,
      { useWarmWorker, idleMs, spawnProcess }
    ).finally(() => {
      inFlightSynthesis.delete(key);
    });
    inFlightSynthesis.set(key, pending);
  }
  await pending;
  return { available: true, wavPath, cached: false };
}

async function ensureCloudAudioFile({ userDataPath, locale, text, rate = 1, settings = {} }) {
  const cacheDir = userDataPath ? ensureDir(path.join(userDataPath, 'tts-cache')) : '';
  if (!settings.ttsEndpoint || !settings.ttsApiKey || !cacheDir) {
    return { available: false, wavPath: '', cached: false };
  }
  const voice = selectCloudVoice(locale, settings);
  const model = settings.ttsModel || 'tts-1';
  const normalizedRate = Number(rate) || 1;
  const hash = crypto.createHash('sha256').update(`cloud|${model}|${voice}|${normalizedRate}|${text}`).digest('hex').slice(0, 24);
  const wavPath = path.join(cacheDir, `cloud_${hash}.wav`);
  if (fs.existsSync(wavPath) && fs.statSync(wavPath).size > 44) {
    return { available: true, wavPath, cached: true };
  }

  const key = `cloud|${wavPath}`;
  let pending = inFlightSynthesis.get(key);
  if (!pending) {
    const endpoint = String(settings.ttsEndpoint).replace(/\/$/, '');
    pending = requestAudioBuffer(`${endpoint}/audio/speech`, {
      Authorization: `Bearer ${settings.ttsApiKey}`,
      'Content-Type': 'application/json'
    }, JSON.stringify({
      model,
      voice,
      input: text,
      speed: normalizedRate,
      response_format: 'wav'
    })).then((audioBuffer) => {
      fs.writeFileSync(wavPath, audioBuffer);
      trimAudioCache(cacheDir);
      return wavPath;
    }).finally(() => {
      inFlightSynthesis.delete(key);
    });
    inFlightSynthesis.set(key, pending);
  }
  await pending;
  return { available: true, wavPath, cached: false };
}

function requestAudioBuffer(urlString, headers, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const client = url.protocol === 'http:' ? http : https;
    const req = client.request({
      method: 'POST',
      hostname: url.hostname,
      port: url.port || undefined,
      path: `${url.pathname}${url.search}`,
      headers
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`云端语音服务错误：${res.statusCode} ${buffer.toString('utf8').slice(0, 120)}`));
          return;
        }
        resolve(buffer);
      });
    });

    req.setTimeout(20000, () => req.destroy(new Error('云端语音服务超时。')));
    req.on('error', (error) => reject(new Error(`云端语音服务连接失败：${error.message}`)));
    req.write(body);
    req.end();
  });
}

function selectCloudVoice(locale, settings = {}) {
  if (locale === 'en-GB') return settings.ttsVoiceUk || 'fable';
  if (locale === 'zh-CN') return settings.ttsVoiceCn || 'nova';
  return settings.ttsVoiceUs || 'alloy';
}

function stopSpeaking() {
  activePlaybackId += 1;
  if (activeProcess) {
    const proc = activeProcess;
    activeProcess = null;
    try {
      proc.kill();
    } catch (_error) {
      // Ignore already exited child process.
    }
  }
  return { ok: true };
}

function shutdown() {
  stopSpeaking();
  for (const key of Array.from(warmPiperWorkers.keys())) {
    disposeWarmWorker(key);
  }
  return { ok: true };
}

function getWarmWorkerStats() {
  const workers = [];
  for (const [key, worker] of warmPiperWorkers.entries()) {
    workers.push({
      key,
      pid: worker.pid,
      alive: Boolean(!worker.disposed && worker.proc && worker.proc.exitCode === null)
    });
  }
  return { count: workers.length, workers };
}

function buildNativeSystemSpeechCommand({ platform = process.platform, text, locale, rate, voiceName, macVoices, linuxTts }) {
  const safeText = String(text || '');
  const safeArgText = safeText.startsWith('-') ? ` ${safeText}` : safeText;

  if (platform === 'win32') {
    return {
      command: 'powershell.exe',
      args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', buildWindowsSpeechScript()],
      env: {
        ...process.env,
        LINGUAFLOW_TTS_B64: Buffer.from(safeText, 'utf8').toString('base64'),
        LINGUAFLOW_TTS_LANG: locale,
        LINGUAFLOW_TTS_RATE: String(mapRateToSapi(rate)),
        LINGUAFLOW_TTS_VOICE: String(voiceName || '')
      }
    };
  }

  if (platform === 'darwin') {
    const macRate = Math.round(180 * rate);
    const availableVoices = Array.isArray(macVoices) ? macVoices : getMacInstalledVoices();
    const chosenVoice = voiceName || pickMacOsVoice(locale, availableVoices);
    const args = ['-r', String(macRate)];
    if (chosenVoice) args.push('-v', chosenVoice);
    args.push(safeArgText);
    return { command: 'say', args, env: { ...process.env } };
  }

  if (platform === 'linux') {
    let resolvedLinuxTts = linuxTts;
    if (resolvedLinuxTts === undefined) {
      if (cachedLinuxTts === null) {
        cachedLinuxTts = detectLinuxSystemTts();
      }
      resolvedLinuxTts = cachedLinuxTts;
    }
    if (resolvedLinuxTts === 'spd-say') {
      const spdRate = rate <= 0.8 ? '-35' : (rate >= 1.2 ? '25' : '0');
      const spdLang = String(locale || 'en-US').toLowerCase().replace('_', '-');
      return {
        command: 'spd-say',
        args: ['-w', '-r', spdRate, '-l', spdLang, safeArgText],
        env: { ...process.env }
      };
    }
    if (resolvedLinuxTts === 'espeak-ng' || resolvedLinuxTts === 'espeak') {
      const espeakRate = String(Math.round(165 * rate));
      const espeakVoice = LINUX_ESPEAK_LANG_MAP[locale] || 'en-us';
      return {
        command: resolvedLinuxTts,
        args: ['-v', espeakVoice, '-s', espeakRate, safeArgText],
        env: { ...process.env }
      };
    }
  }

  return null;
}

async function synthesizeSpeech(payload = {}) {
  const text = String(payload.text || '').trim();
  if (!text) {
    return { ok: false, message: '暂无可朗读内容。' };
  }

  const settings = payload.settings || {};
  const englishAccent = payload.englishAccent || settings.englishAccent || 'en-US';
  const locale = mapLanguageToLocale(payload.language, payload.locale, englishAccent);
  const engine = payload.engine || settings.speechEngine || 'piper';
  const userDataPath = payload.userDataPath || '';

  // Renderer HTML5 <audio> applies playbackRate (0.75x / 1.0x / 1.25x) with pitch preservation,
  // so synthesizing at 1.0x allows all speeds to share a single warm worker and disk cache entry.
  if (engine === 'piper' && userDataPath) {
    const ensured = await ensurePiperAudioFile({
      userDataPath,
      locale,
      text,
      rate: 1,
      useWarmWorker: payload.useWarmWorker !== false,
      idleMs: payload.idleMs,
      spawnProcess: payload.spawnProcess
    });
    if (ensured.available) {
      const audioBytes = new Uint8Array(fs.readFileSync(ensured.wavPath));
      return {
        ok: true,
        audioBytes,
        mimeType: 'audio/wav',
        locale,
        engine: 'piper',
        cached: ensured.cached
      };
    }
    return {
      ok: false,
      fallbackToSystem: true,
      silentFallback: true,
      missingLocale: locale,
      message: ''
    };
  }

  if (engine === 'openai-tts' && userDataPath) {
    if (!settings.ttsEndpoint || !settings.ttsApiKey) {
      return {
        ok: false,
        fallbackToSystem: true,
        silentFallback: false,
        message: '在线神经语音未配置接口地址或 API Key，已回退系统语音。'
      };
    }
    const ensured = await ensureCloudAudioFile({
      userDataPath,
      locale,
      text,
      rate: 1,
      settings
    });
    if (ensured.available) {
      const audioBytes = new Uint8Array(fs.readFileSync(ensured.wavPath));
      return {
        ok: true,
        audioBytes,
        mimeType: 'audio/wav',
        locale,
        engine: 'openai-tts',
        cached: ensured.cached
      };
    }
  }

  return {
    ok: false,
    fallbackToSystem: true,
    silentFallback: true,
    message: ''
  };
}

async function prewarmSpeech(payload = {}) {
  const settings = payload.settings || {};
  const engine = payload.engine || settings.speechEngine || 'piper';
  const userDataPath = payload.userDataPath || '';

  // Strictly prewarm offline local Piper only (never spend cloud TTS quota proactively).
  if (engine !== 'piper' || !userDataPath) {
    return { ok: false, skipped: true };
  }

  const englishAccent = payload.englishAccent || settings.englishAccent || 'en-US';
  const locale = mapLanguageToLocale(payload.language, payload.locale, englishAccent);
  const status = getVoicePackStatus(userDataPath);
  const modelPath = status.models[locale];
  if (!status.hasBinary || !modelPath) {
    return { ok: false, skipped: true };
  }

  const cacheDir = ensureDir(path.join(userDataPath, 'tts-cache'));
  const text = String(payload.text || '').trim();
  if (text && text.length <= 420) {
    try {
      const ensured = await ensurePiperAudioFile({
        userDataPath,
        locale,
        text,
        rate: 1,
        useWarmWorker: payload.useWarmWorker !== false,
        idleMs: payload.idleMs,
        spawnProcess: payload.spawnProcess
      });
      return { ok: true, locale, warmedText: true, cached: ensured.cached };
    } catch (_error) {
      return { ok: false, skipped: true };
    }
  }

  try {
    getOrSpawnWarmPiperWorker({
      binaryPath: status.binaryPath,
      espeakDataDir: status.espeakDataDir,
      modelPath,
      cacheDir,
      rate: 1,
      idleMs: payload.idleMs || PIPER_WORKER_IDLE_MS,
      spawnProcess: payload.spawnProcess
    });
    return { ok: true, locale, warmedWorker: true };
  } catch (_error) {
    return { ok: false, skipped: true };
  }
}

async function speakText(payload = {}) {
  const text = String(payload.text || '').trim();
  if (!text) {
    return { ok: false, message: '暂无可朗读内容。' };
  }

  stopSpeaking();
  const playbackId = activePlaybackId;
  const settings = payload.settings || {};
  const englishAccent = payload.englishAccent || settings.englishAccent || 'en-US';
  const locale = mapLanguageToLocale(payload.language, payload.locale, englishAccent);
  const rate = Number(payload.rate || settings.speechRate) || 1;
  const engine = payload.engine || settings.speechEngine || 'piper';
  const userDataPath = payload.userDataPath || '';

  // Engine 1: Standalone offline neural voice pack (Piper) in userData/voice-packs/
  if (engine === 'piper' && userDataPath) {
    const ensured = await ensurePiperAudioFile({
      userDataPath,
      locale,
      text,
      rate,
      useWarmWorker: payload.useWarmWorker !== false
    });
    if (ensured.available) {
      if (playbackId !== activePlaybackId) return { ok: true, stopped: true };
      const played = await playWavFile(ensured.wavPath, playbackId);
      return { ...played, locale, engine: 'piper' };
    }
    if (payload.strictEngine) {
      return {
        ok: false,
        fallbackToSystem: true,
        silentFallback: true,
        missingLocale: locale,
        message: ''
      };
    }
  }

  // Engine 2: OpenAI-compatible Neural TTS (/audio/speech) with local WAV disk cache
  if (engine === 'openai-tts' && settings.ttsEndpoint && settings.ttsApiKey && userDataPath) {
    const ensured = await ensureCloudAudioFile({
      userDataPath,
      locale,
      text,
      rate,
      settings
    });
    if (ensured.available) {
      if (playbackId !== activePlaybackId) return { ok: true, stopped: true };
      const played = await playWavFile(ensured.wavPath, playbackId);
      return { ...played, locale, engine: 'openai-tts' };
    }
  }

  // Engine 3: System native TTS fallback (Windows System.Speech / macOS say / Linux spd-say & espeak-ng)
  const nativeSpec = buildNativeSystemSpeechCommand({
    text,
    locale,
    rate,
    voiceName: payload.voiceName
  });
  if (!nativeSpec) {
    return {
      ok: false,
      message: '未检测到系统本地语音引擎，请在设置中下载「独立离线语音包」或切换为「在线神经语音」。'
    };
  }

  return new Promise((resolve, reject) => {
    const child = execFile(nativeSpec.command, nativeSpec.args, {
      env: nativeSpec.env,
      windowsHide: true
    }, (error) => {
      if (activeProcess === child) {
        activeProcess = null;
      }
      if (playbackId !== activePlaybackId) {
        resolve({ ok: true, stopped: true });
        return;
      }
      if (error) {
        reject(new Error('语音播放失败，请检查系统语音包或音频输出设备。'));
        return;
      }
      resolve({ ok: true, locale, engine: 'system' });
    });

    activeProcess = child;
  });
}

module.exports = {
  speakText,
  synthesizeSpeech,
  prewarmSpeech,
  stopSpeaking,
  shutdown,
  getWarmWorkerStats,
  mapLanguageToLocale,
  mapRateToSapi,
  getVoicePackStatus,
  inferModelLocale,
  detectLinuxWavPlayer,
  detectLinuxSystemTts,
  pickMacOsVoice,
  buildPiperSpawnEnv,
  buildNativeSystemSpeechCommand,
  buildWindowsSpeechScript
};
