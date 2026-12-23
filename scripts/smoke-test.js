const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const {
  generate,
  buildQuickMock,
  buildScenarioMock,
  detectLanguage,
  isNonTranslatableInput,
  isWordLookup,
  resolveTargetLanguage,
  extractPartialJsonString,
  getPrompt,
  hasTargetScript
} = require('../src/translator');
const { execFileSync, spawn } = require('child_process');
const dictionary = require('../src/dictionary');
const store = require('../src/storage');
const speech = require('../src/speech');
const voiceInstaller = require('../src/voice-installer');
const platformHelper = require('../src/platform');

async function testZeroTokenAndSseEndToEnd(tempDir) {
  let serverHits = 0;

  const server = http.createServer((req, res) => {
    if (req.url !== '/chat/completions') {
      res.writeHead(404);
      res.end();
      return;
    }
    serverHits += 1;
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      const reqJson = JSON.parse(body);
      const userMsg = reqJson.messages[1].content;
      const isTraceWord = userMsg.trim().toLowerCase() === 'trace';
      const replyJson = isTraceWord
        ? JSON.stringify({
          translatedForeign: '追踪；链路追溯',
          phoneticUs: '/treɪs/',
          phoneticUk: '/treɪs/',
          definitions: [{ pos: 'v.', meaning: '追踪；溯源' }],
          example: { source: 'We can trace the request ID.', target: '我们可以追踪该请求 ID。' }
        })
        : JSON.stringify({
          translatedForeign: '我们能对齐一下发布窗口吗？'
        });

      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
      const chunks = replyJson.match(/.{1,12}/g) || [replyJson];
      chunks.forEach((piece) => {
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: piece } }] })}\n\n`);
      });
      res.write('data: [DONE]\n\n');
      res.end();
    });
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const port = server.address().port;
    const providerSettings = {
      provider: 'openai-compatible',
      apiKey: 'test-key',
      modelName: 'test-model',
      endpoint: `http://127.0.0.1:${port}`,
      defaultTargetLanguage: '英文',
      autoBidirectional: true,
      preferOfflineCache: true,
      englishAccent: 'en-US'
    };
    const cacheAdapter = {
      buildKey: store.buildTranslationCacheKey,
      get: store.getCachedTranslation,
      set: store.setCachedTranslation
    };

    // A) Built-in dictionary word -> 0 server hits!
    const dictHit = await generate({
      mode: 'smart_translate',
      inputText: 'schedule',
      autoBidirectional: true,
      targetLanguage: 'auto'
    }, providerSettings, { cache: cacheAdapter });
    assert.strictEqual(serverHits, 0);
    assert.strictEqual(dictHit.tokenSource, 'local_dict');
    assert.strictEqual(dictHit.tokenSaved, true);
    assert.strictEqual(dictHit.phoneticUs, '/ˈskedʒuːl/');
    assert.strictEqual(dictHit.phoneticUk, '/ˈʃedjuːl/');

    // B) Sentence first time -> streams from AI (1 server hit)
    const streamedPartials = [];
    const firstSentence = await generate({
      mode: 'smart_translate',
      inputText: 'Could we align on the release window?',
      autoBidirectional: true,
      targetLanguage: 'auto'
    }, providerSettings, {
      cache: cacheAdapter,
      onStream: (chunk) => {
        if (chunk.partialTranslated) streamedPartials.push(chunk.partialTranslated);
      }
    });
    assert.strictEqual(serverHits, 1);
    assert.ok(streamedPartials.length >= 1);
    assert.strictEqual(firstSentence.tokenSource, 'ai');
    assert.strictEqual(firstSentence.translatedForeign, '我们能对齐一下发布窗口吗？');

    // C) Same sentence second time (even from quick_translate!) -> 0-token cache hit!
    const cachedSentence = await generate({
      mode: 'quick_translate',
      inputText: 'Could we align on the release window?',
      autoBidirectional: true,
      targetLanguage: 'auto'
    }, providerSettings, { cache: cacheAdapter });
    assert.strictEqual(serverHits, 1);
    assert.strictEqual(cachedSentence.tokenSource, 'local_cache');
    assert.strictEqual(cachedSentence.fromCache, true);
    assert.strictEqual(cachedSentence.tokenSaved, true);
    assert.strictEqual(cachedSentence.translatedForeign, '我们能对齐一下发布窗口吗？');

    // D) Force AI refresh on dictionary word -> bypasses local dict & calls AI
    const forcedWord = await generate({
      mode: 'smart_translate',
      inputText: 'Trace',
      autoBidirectional: true,
      targetLanguage: 'auto',
      forceRefresh: true
    }, providerSettings, { cache: cacheAdapter });
    assert.strictEqual(serverHits, 2);
    assert.strictEqual(forcedWord.tokenSource, 'ai');
    assert.strictEqual(forcedWord.entryType, 'word');
    assert.strictEqual(forcedWord.phoneticUs, '/treɪs/');
    assert.strictEqual(forcedWord.phoneticUk, '/treɪs/');

    // E) Non-translatable URL -> 0 server hits!
    const urlResult = await generate({
      mode: 'smart_translate',
      inputText: 'https://api.deepseek.com',
      autoBidirectional: true,
      targetLanguage: 'auto'
    }, providerSettings, { cache: cacheAdapter });
    assert.strictEqual(serverHits, 2);
    assert.strictEqual(urlResult.tokenSource, 'direct_skip');
    assert.strictEqual(urlResult.tokenSaved, true);
  } finally {
    server.close();
  }
}

async function testVoicePackInstallerEndToEnd(tempDir) {
  if (process.platform !== 'win32') return;

  const stagingDir = path.join(tempDir, 'staging-piper-zip');
  const piperInner = path.join(stagingDir, 'piper');
  const espeakInner = path.join(piperInner, 'espeak-ng-data');
  fs.mkdirSync(espeakInner, { recursive: true });
  fs.writeFileSync(path.join(piperInner, 'piper.exe'), 'MOCK-PIPER-BINARY', 'utf8');
  fs.writeFileSync(path.join(espeakInner, 'phontab'), 'MOCK-ESPEAK', 'utf8');

  const zipAssetPath = path.join(tempDir, 'asset-piper.zip');
  execFileSync('powershell.exe', [
    '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command',
    '$ProgressPreference = "SilentlyContinue"; Compress-Archive -Path $env:SRC_PATH -DestinationPath $env:ZIP_PATH -Force'
  ], {
    env: { ...process.env, SRC_PATH: piperInner, ZIP_PATH: zipAssetPath }
  });
  const zipBytes = fs.readFileSync(zipAssetPath);

  let downloadRequests = 0;
  const server = http.createServer((req, res) => {
    if (req.url === '/broken-mirror') {
      res.writeHead(502);
      res.end('mirror down');
      return;
    }
    if (req.url === '/redirect-zip') {
      res.writeHead(302, { Location: '/piper_windows_amd64.zip' });
      res.end();
      return;
    }
    downloadRequests += 1;
    if (req.url === '/piper_windows_amd64.zip') {
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': zipBytes.length });
      res.end(zipBytes);
      return;
    }
    if (req.url.endsWith('.onnx')) {
      const payload = Buffer.alloc(1024, 65);
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': payload.length });
      res.end(payload);
      return;
    }
    if (req.url.endsWith('.onnx.json')) {
      const payload = Buffer.from(JSON.stringify({ audio: { sample_rate: 22050 } }), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': payload.length });
      res.end(payload);
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const installRoot = path.join(tempDir, 'install-user-data');
    const manifest = {
      engineWin64: {
        id: 'piper_engine',
        label: 'Piper',
        fileName: 'piper_windows_amd64.zip',
        minBytes: 50,
        urls: [`${baseUrl}/broken-mirror`, `${baseUrl}/redirect-zip`]
      },
      voices: [
        {
          id: 'us_model',
          locale: 'en-US',
          label: 'US',
          fileName: 'en_US-lessac-medium.onnx',
          minBytes: 100,
          urls: [`${baseUrl}/broken-mirror`, `${baseUrl}/en_US-lessac-medium.onnx`]
        },
        {
          id: 'us_json',
          locale: 'en-US',
          label: 'US JSON',
          fileName: 'en_US-lessac-medium.onnx.json',
          minBytes: 10,
          urls: [`${baseUrl}/en_US-lessac-medium.onnx.json`]
        },
        {
          id: 'gb_model',
          locale: 'en-GB',
          label: 'UK',
          fileName: 'en_GB-cori-medium.onnx',
          minBytes: 100,
          urls: [`${baseUrl}/en_GB-cori-medium.onnx`]
        },
        {
          id: 'gb_json',
          locale: 'en-GB',
          label: 'UK JSON',
          fileName: 'en_GB-cori-medium.onnx.json',
          minBytes: 10,
          urls: [`${baseUrl}/en_GB-cori-medium.onnx.json`]
        }
      ]
    };

    const progressEvents = [];
    const firstInstall = await voiceInstaller.installEnglishVoicePacks(installRoot, {
      manifest,
      useNodeHttp: true,
      onProgress: (ev) => progressEvents.push(ev)
    });
    assert.strictEqual(firstInstall.ok, true);
    assert.strictEqual(firstInstall.alreadyInstalled, false);
    assert.strictEqual(firstInstall.status.hasBinary, true);
    assert.strictEqual(firstInstall.status.hasUs, true);
    assert.strictEqual(firstInstall.status.hasUk, true);
    assert.strictEqual(firstInstall.status.readyForEnglish, true);
    assert.ok(firstInstall.status.espeakDataDir.endsWith('espeak-ng-data'));
    assert.ok(progressEvents.some((ev) => ev.stage === 'extracting'));
    assert.ok(progressEvents.some((ev) => ev.stage === 'done' && ev.percent === 100));

    // Re-running skips all already-installed files (0 extra HTTP downloads)
    const countAfterFirst = downloadRequests;
    const secondInstall = await voiceInstaller.installEnglishVoicePacks(installRoot, {
      manifest,
      useNodeHttp: true
    });
    assert.strictEqual(secondInstall.ok, true);
    assert.strictEqual(secondInstall.alreadyInstalled, true);
    assert.strictEqual(downloadRequests, countAfterFirst);

    // Non-English locale silently signals fallback to system voice without noisy error
    const cnFallback = await speech.speakText({
      text: '中文测试',
      language: '中文',
      engine: 'piper',
      strictEngine: true,
      userDataPath: installRoot
    });
    assert.strictEqual(cnFallback.ok, false);
    assert.strictEqual(cnFallback.fallbackToSystem, true);
    assert.strictEqual(cnFallback.silentFallback, true);
  } finally {
    server.close();
  }
}

async function testWarmPiperWorkerAndLowLatency(tempDir) {
  const userData = path.join(tempDir, 'warm-piper-user-data');
  const vpDir = path.join(userData, 'voice-packs');
  const piperDir = path.join(vpDir, 'piper');
  fs.mkdirSync(piperDir, { recursive: true });

  const binName = process.platform === 'win32' ? 'piper.exe' : 'piper';
  fs.writeFileSync(path.join(piperDir, binName), 'MOCK', 'utf8');
  fs.writeFileSync(path.join(vpDir, 'en_US-lessac-medium.onnx'), 'MODEL', 'utf8');
  fs.writeFileSync(path.join(vpDir, 'en_US-lessac-medium.onnx.json'), '{}', 'utf8');

  const logFile = path.join(tempDir, 'mock-piper-log.jsonl');
  const mockWorkerScript = path.join(tempDir, 'mock-piper.js');
  fs.writeFileSync(mockWorkerScript, `
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const args = process.argv.slice(2);
const logFile = process.env.MOCK_LOG_FILE;
const failJsonMode = process.env.MOCK_FAIL_JSON === '1';

function makeWav(tag) {
  const body = Buffer.from('RIFF' + '0'.repeat(60) + tag, 'utf8');
  return body;
}

if (args.includes('--json-input')) {
  if (failJsonMode) {
    process.stderr.write('json-input unsupported\\n');
    process.exit(2);
  }
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const obj = JSON.parse(trimmed);
    const outPath = path.resolve(process.cwd(), obj.output_file);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, makeWav(obj.text));
    fs.appendFileSync(logFile, JSON.stringify({ mode: 'warm', pid: process.pid, text: obj.text }) + '\\n');
    process.stdout.write(obj.output_file + '\\n');
  });
} else {
  const idx = args.indexOf('--output_file');
  const outArg = idx >= 0 ? args[idx + 1] : '';
  let input = '';
  process.stdin.on('data', (c) => { input += String(c); });
  process.stdin.on('end', () => {
    const outPath = path.resolve(process.cwd(), outArg);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, makeWav(input.trim()));
    fs.appendFileSync(logFile, JSON.stringify({ mode: 'oneshot', pid: process.pid, text: input.trim() }) + '\\n');
  });
}
`, 'utf8');

  const makeMockSpawn = (failJson = false) => (_cmd, args, opts) => spawn(
    process.execPath,
    [mockWorkerScript, ...args],
    {
      ...opts,
      env: { ...opts.env, MOCK_LOG_FILE: logFile, MOCK_FAIL_JSON: failJson ? '1' : '0' }
    }
  );

  try {
    // Cloud TTS must never be proactively prewarmed
    const skippedCloud = await speech.prewarmSpeech({
      engine: 'openai-tts',
      locale: 'en-US',
      text: 'Hello',
      userDataPath: userData
    });
    assert.strictEqual(skippedCloud.skipped, true);

    const mockSpawn = makeMockSpawn(false);

    // 1. Prewarm idle worker (loads model in background)
    const warmed = await speech.prewarmSpeech({
      engine: 'piper',
      locale: 'en-US',
      userDataPath: userData,
      spawnProcess: mockSpawn
    });
    assert.strictEqual(warmed.ok, true);
    assert.strictEqual(warmed.warmedWorker, true);
    const stats1 = speech.getWarmWorkerStats();
    assert.strictEqual(stats1.count, 1);
    const workerPid = stats1.workers[0].pid;

    // 2. Two distinct sentences reuse the EXACT same warm worker PID
    const s1 = await speech.synthesizeSpeech({
      engine: 'piper',
      locale: 'en-US',
      text: 'First warm sentence.',
      userDataPath: userData,
      spawnProcess: mockSpawn
    });
    assert.strictEqual(s1.ok, true);
    assert.strictEqual(s1.cached, false);
    assert.ok(s1.audioBytes instanceof Uint8Array && s1.audioBytes.length > 44);

    const s2 = await speech.synthesizeSpeech({
      engine: 'piper',
      locale: 'en-US',
      text: 'Second warm sentence.',
      userDataPath: userData,
      spawnProcess: mockSpawn
    });
    assert.strictEqual(s2.ok, true);
    assert.strictEqual(s2.cached, false);
    assert.strictEqual(speech.getWarmWorkerStats().workers[0].pid, workerPid);

    // 3. Repeat sentence hits disk cache immediately (0 extra worker synthesis)
    const s1Cached = await speech.synthesizeSpeech({
      engine: 'piper',
      locale: 'en-US',
      text: 'First warm sentence.',
      userDataPath: userData,
      spawnProcess: mockSpawn
    });
    assert.strictEqual(s1Cached.ok, true);
    assert.strictEqual(s1Cached.cached, true);

    // 4. Concurrent duplicate synthesis deduplicates to 1 worker run
    const [d1, d2] = await Promise.all([
      speech.synthesizeSpeech({
        engine: 'piper',
        locale: 'en-US',
        text: 'Dedup concurrent sentence.',
        userDataPath: userData,
        spawnProcess: mockSpawn
      }),
      speech.synthesizeSpeech({
        engine: 'piper',
        locale: 'en-US',
        text: 'Dedup concurrent sentence.',
        userDataPath: userData,
        spawnProcess: mockSpawn
      })
    ]);
    assert.strictEqual(d1.ok, true);
    assert.strictEqual(d2.ok, true);

    const warmLogs = fs.readFileSync(logFile, 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
    assert.strictEqual(warmLogs.length, 3);
    assert.ok(warmLogs.every((entry) => entry.mode === 'warm' && entry.pid === workerPid));

    // 5. Shutdown cleans up all warm workers
    speech.shutdown();
    assert.strictEqual(speech.getWarmWorkerStats().count, 0);

    // 6. Automatic fallback to one-shot synthesis if warm worker fails
    const fallbackSpawn = makeMockSpawn(true);
    const sFallback = await speech.synthesizeSpeech({
      engine: 'piper',
      locale: 'en-US',
      text: 'Fallback oneshot sentence.',
      userDataPath: userData,
      spawnProcess: fallbackSpawn
    });
    assert.strictEqual(sFallback.ok, true);
    assert.ok(sFallback.audioBytes instanceof Uint8Array && sFallback.audioBytes.length > 44);
    const allLogs = fs.readFileSync(logFile, 'utf8').trim().split(/\r?\n/).map((line) => JSON.parse(line));
    assert.strictEqual(allLogs[allLogs.length - 1].mode, 'oneshot');
  } finally {
    speech.shutdown();
  }
}

async function run() {
  const settings = {
    provider: 'mock',
    defaultTargetLanguage: '英文',
    defaultTone: '自然得体',
    autoBidirectional: true,
    manualTargetLanguage: '中文',
    englishAccent: 'en-US',
    preferOfflineCache: true,
    speechRate: 1,
    speechVoice: '',
    speechEngine: 'system'
  };

  // 1. Offline dictionary lookup & inflection lemmatization
  const stats = dictionary.getDictionaryStats();
  assert.ok(stats.builtinCount >= 140, `Expected >= 140 builtin words, got ${stats.builtinCount}`);
  const traceEntry = dictionary.lookupWord('Trace');
  assert.ok(traceEntry && traceEntry.phoneticUs === '/treɪs/' && traceEntry.phoneticUk === '/treɪs/');
  const scheduleEntry = dictionary.lookupWord('scheduled');
  assert.ok(scheduleEntry && scheduleEntry.matchedKey === 'schedule');
  assert.strictEqual(scheduleEntry.phoneticUs, '/ˈskedʒuːl/');
  assert.strictEqual(scheduleEntry.phoneticUk, '/ˈʃedjuːl/');
  const tracingEntry = dictionary.lookupWord('tracing');
  assert.ok(tracingEntry && tracingEntry.matchedKey === 'trace');
  const deadlinesEntry = dictionary.lookupWord('deadlines');
  assert.ok(deadlinesEntry && deadlinesEntry.matchedKey === 'deadline');

  // 2. Existing Chinese -> foreign quick mock
  const quick = buildQuickMock('如果你们方便的话，我们希望把验收时间调整到下周三下午。', '英文');
  assert.strictEqual(quick.mode, 'quick_translate');
  assert.strictEqual(quick.entryType, 'sentence');
  assert.strictEqual(quick.detectedLanguage, '中文');
  assert.ok(quick.translatedForeign.includes('acceptance review'));

  const koreanQuick = buildQuickMock('明天的需求评审会议我将按时抵达', '韩文');
  assert.strictEqual(koreanQuick.targetLanguage, '韩文');
  assert.ok(/[가-힣]/.test(koreanQuick.translatedForeign));

  // 3. Language detection & non-translatable detection
  assert.strictEqual(detectLanguage('Hello'), '英文');
  assert.strictEqual(detectLanguage('Trace'), '英文');
  assert.strictEqual(detectLanguage('把 Trace 改一下'), '中文');
  assert.strictEqual(detectLanguage('明日の要件レビュー会議には時間どおりに到着します。'), '日语');
  assert.strictEqual(detectLanguage('이 프로젝트의 마감일은 언제인가요?'), '韩文');
  assert.strictEqual(detectLanguage('Wann ist die Frist für dieses Projekt?'), '德语');
  assert.strictEqual(detectLanguage("J'arriverai à l'heure à la réunion."), '法语');
  assert.strictEqual(isNonTranslatableInput('https://example.com/docs'), true);
  assert.strictEqual(isNonTranslatableInput('user@example.com'), true);
  assert.strictEqual(isNonTranslatableInput('2026-12-23'), true);
  assert.strictEqual(isNonTranslatableInput('Trace'), false);

  // 4. Word lookup vs sentence detection
  assert.strictEqual(isWordLookup('Trace', '英文', '中文'), true);
  assert.strictEqual(isWordLookup('acceptance review', '英文', '中文'), true);
  assert.strictEqual(isWordLookup('What is the deadline for this project?', '英文', '中文'), false);
  assert.strictEqual(isWordLookup('追踪', '中文', '英文'), false);

  // 5. Auto bidirectional & manual override target resolution
  assert.strictEqual(
    resolveTargetLanguage('Trace', { mode: 'smart_translate', autoBidirectional: true }, settings),
    '中文'
  );
  assert.strictEqual(
    resolveTargetLanguage('你好，今天开会吗？', { mode: 'smart_translate', autoBidirectional: true }, settings),
    '英文'
  );
  assert.strictEqual(
    resolveTargetLanguage('Trace', { mode: 'smart_translate', autoBidirectional: false, targetLanguage: '日语' }, settings),
    '日语'
  );

  // 6. Compressed prompts & US/UK accent hint
  const wordPrompt = getPrompt({
    mode: 'smart_translate',
    inputText: 'resilience',
    autoBidirectional: true,
    targetLanguage: 'auto'
  }, settings);
  assert.strictEqual(wordPrompt.wordLookup, true);
  assert.ok(wordPrompt.systemPrompt.includes('phoneticUs'));
  assert.ok(wordPrompt.systemPrompt.includes('phoneticUk'));
  assert.strictEqual(wordPrompt.userPrompt, 'resilience');

  const ukSentencePrompt = getPrompt({
    mode: 'smart_translate',
    inputText: '请确认日程安排',
    autoBidirectional: true,
    targetLanguage: 'auto'
  }, { ...settings, englishAccent: 'en-GB' });
  assert.ok(ukSentencePrompt.systemPrompt.includes('British English'));
  assert.ok(ukSentencePrompt.systemPrompt.length < 140);
  assert.ok(ukSentencePrompt.maxTokens >= 220);

  // 7. Partial JSON string extractor for SSE streaming
  assert.strictEqual(extractPartialJsonString('{"translatedForeign":"追踪；痕', 'translatedForeign'), '追踪；痕');
  assert.strictEqual(extractPartialJsonString('{"translatedForeign":"He said \\"Hi', 'translatedForeign'), 'He said "Hi');
  assert.strictEqual(extractPartialJsonString('{"translatedForeign":"\\u4e2d\\u6587', 'translatedForeign'), '中文');
  assert.strictEqual(hasTargetScript('追踪', '中文'), true);
  assert.strictEqual(hasTargetScript('Trace', '中文'), false);

  // 8. Transparent fallback metadata when real provider fails (on non-dict sentence)
  const fallbackResult = await generate({
    mode: 'smart_translate',
    inputText: 'Please confirm this custom workflow sentence.',
    autoBidirectional: true,
    targetLanguage: 'auto',
    allowMockFallback: true
  }, {
    ...settings,
    provider: 'deepseek',
    apiKey: '',
    endpoint: 'https://api.deepseek.com',
    modelName: 'deepseek-v4-flash'
  });
  assert.strictEqual(fallbackResult.isFallback, true);
  assert.ok(fallbackResult.fallbackReason.includes('补全'));

  // 9. Scenario talk still targets default foreign language
  const scenario = buildScenarioMock({
    ideaText: '客户希望调整验收时间到下周三下午，语气要更得体一点。',
    scene: '工作沟通',
    tone: '自然得体',
    targetLanguage: '英文'
  }, settings);
  assert.strictEqual(scenario.mode, 'scenario_talk');
  assert.ok(scenario.translatedForeign.includes('acceptance review'));

  // 10. Storage persistence, external dictionary loader, voice pack status & SSE/cache end-to-end
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'linguaflow-smoke-'));
  try {
    store.init(tempDir);
    const initial = store.getSettings();
    assert.strictEqual(initial.englishAccent, 'en-US');
    assert.strictEqual(initial.preferOfflineCache, true);
    assert.strictEqual(initial.speechEngine, 'piper');

    // Legacy DB with old default speechEngine='system' (not user-selected) migrates to 'piper'
    const legacyDbPath = path.join(tempDir, 'linguaflow-v2-db.json');
    const rawLegacy = JSON.parse(fs.readFileSync(legacyDbPath, 'utf8'));
    rawLegacy.settings.speechEngine = 'system';
    delete rawLegacy.settings.speechEngineUserSelected;
    fs.writeFileSync(legacyDbPath, JSON.stringify(rawLegacy, null, 2), 'utf8');
    assert.strictEqual(store.getSettings().speechEngine, 'piper');

    // Explicit user selection of 'system' persists
    store.updateSettings({ speechEngine: 'system' });
    assert.strictEqual(store.getSettings().speechEngine, 'system');

    const updated = store.updateSettings({
      englishAccent: 'en-GB',
      speechRate: 0.75,
      speechEngine: 'piper',
      preferOfflineCache: true
    });
    assert.strictEqual(updated.englishAccent, 'en-GB');
    assert.strictEqual(updated.speechRate, 0.75);
    assert.strictEqual(updated.speechEngine, 'piper');

    store.recordTokenMetric('localDictHits');
    store.recordTokenMetric('cacheHits');
    store.recordTokenMetric('aiCalls');
    const tokenStats = store.getTokenStats();
    assert.strictEqual(tokenStats.localDictHits, 1);
    assert.strictEqual(tokenStats.cacheHits, 1);
    assert.strictEqual(tokenStats.aiCalls, 1);

    // External dictionary JSON pack loading
    const dictDir = path.join(tempDir, 'dictionaries');
    fs.mkdirSync(dictDir, { recursive: true });
    fs.writeFileSync(path.join(dictDir, 'custom.json'), JSON.stringify({
      serendipity: {
        us: '/ˌserənˈdɪpəti/',
        uk: '/ˌserənˈdɪpəti/',
        core: '意外之喜；机缘巧合'
      }
    }), 'utf8');
    const loadedExt = dictionary.initExternalDictionaries(tempDir);
    assert.strictEqual(loadedExt.loadedCount, 1);
    const extHit = dictionary.lookupWord('serendipity');
    assert.ok(extHit && extHit.fromExternal && extHit.translatedForeign === '意外之喜；机缘巧合');

    // Voice pack directory inspection (requires paired .onnx + .onnx.json)
    const vpDir = path.join(tempDir, 'voice-packs');
    fs.mkdirSync(vpDir, { recursive: true });
    fs.writeFileSync(path.join(vpDir, 'en_GB-alba-medium.onnx'), 'mock');
    fs.writeFileSync(path.join(vpDir, 'en_GB-alba-medium.onnx.json'), '{}');
    const vpStatus = speech.getVoicePackStatus(tempDir);
    assert.ok(vpStatus.installedLocales.includes('en-GB'));

    // Real localhost voice pack installer (mirror fallback, 302 redirect, unzip, idempotent skip)
    try {
      await testVoicePackInstallerEndToEnd(tempDir);
      console.log('Voice pack installer end-to-end test passed.');
    } catch (error) {
      if (error && (error.code === 'EACCES' || error.code === 'EPERM')) {
        console.log('Voice pack loopback server skipped in restricted environment.');
      } else {
        throw error;
      }
    }

    // Real localhost SSE + 0-token cache + offline dict end-to-end test
    try {
      await testZeroTokenAndSseEndToEnd(tempDir);
      console.log('Zero-token + SSE end-to-end test passed.');
    } catch (error) {
      if (error && (error.code === 'EACCES' || error.code === 'EPERM')) {
        console.log('SSE loopback server skipped in restricted environment.');
      } else {
        throw error;
      }
    }

    // Real multi-process warm Piper worker, cache hit, dedup, shutdown & crash-fallback test
    await testWarmPiperWorkerAndLowLatency(tempDir);
    console.log('Warm Piper worker & low-latency speech test passed.');

    store.clearTranslationCache();
    assert.strictEqual(store.getTokenStats().cacheCount, 0);
  } finally {
    dictionary.initExternalDictionaries('');
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  // 11. Speech module US/UK accent mapping & rate mapping
  assert.strictEqual(speech.mapLanguageToLocale('英文', '', 'en-US'), 'en-US');
  assert.strictEqual(speech.mapLanguageToLocale('英文', '', 'en-GB'), 'en-GB');
  assert.strictEqual(speech.mapLanguageToLocale('美式英语'), 'en-US');
  assert.strictEqual(speech.mapLanguageToLocale('英式英语'), 'en-GB');
  assert.strictEqual(speech.mapLanguageToLocale('中文'), 'zh-CN');
  assert.strictEqual(speech.inferModelLocale('en_US-lessac-medium.onnx'), 'en-US');
  assert.strictEqual(speech.inferModelLocale('en_GB-cori-medium.onnx'), 'en-GB');
  assert.strictEqual(speech.mapRateToSapi(0.75), -3);
  assert.strictEqual(speech.mapRateToSapi(1), 0);
  assert.strictEqual(speech.mapRateToSapi(1.25), 2);
  assert.deepStrictEqual(speech.stopSpeaking(), { ok: true });
  const emptySpeak = await speech.speakText({ text: '   ', language: '英文' });
  assert.strictEqual(emptySpeak.ok, false);

  // 12. Cross-platform compatibility matrix (Windows / macOS / Linux)
  const winAsset = voiceInstaller.resolveEngineAsset('win32', 'x64');
  assert.ok(winAsset && winAsset.fileName === 'piper_windows_amd64.zip' && winAsset.archiveType === 'zip');
  const macArmAsset = voiceInstaller.resolveEngineAsset('darwin', 'arm64');
  assert.ok(macArmAsset && macArmAsset.fileName === 'piper_macos_aarch64.tar.gz' && macArmAsset.archiveType === 'tar.gz');
  const macX64Asset = voiceInstaller.resolveEngineAsset('darwin', 'x64');
  assert.ok(macX64Asset && macX64Asset.fileName === 'piper_macos_x64.tar.gz' && macX64Asset.archiveType === 'tar.gz');
  const linuxX64Asset = voiceInstaller.resolveEngineAsset('linux', 'x64');
  assert.ok(linuxX64Asset && linuxX64Asset.fileName === 'piper_linux_x86_64.tar.gz' && linuxX64Asset.archiveType === 'tar.gz');
  const linuxArm64Asset = voiceInstaller.resolveEngineAsset('linux', 'arm64');
  assert.ok(linuxArm64Asset && linuxArm64Asset.fileName === 'piper_linux_aarch64.tar.gz' && linuxArm64Asset.archiveType === 'tar.gz');
  const linuxArmAsset = voiceInstaller.resolveEngineAsset('linux', 'arm');
  assert.ok(linuxArmAsset && linuxArmAsset.fileName === 'piper_linux_armv7l.tar.gz' && linuxArmAsset.archiveType === 'tar.gz');
  assert.strictEqual(voiceInstaller.resolveEngineAsset('linux', 's390x'), null);
  assert.strictEqual(voiceInstaller.resolveEngineAsset('freebsd', 'x64'), null);

  // Piper shared-library spawn env across OSes
  const linuxEnv = speech.buildPiperSpawnEnv('/opt/piper', 'linux', { LD_LIBRARY_PATH: '/usr/lib' });
  assert.strictEqual(linuxEnv.LD_LIBRARY_PATH, '/opt/piper:/usr/lib');
  const macEnv = speech.buildPiperSpawnEnv('/Applications/piper', 'darwin', {});
  assert.strictEqual(macEnv.DYLD_LIBRARY_PATH, '/Applications/piper');
  const winEnv = speech.buildPiperSpawnEnv('C:\\piper', 'win32', {});
  assert.strictEqual(winEnv.LD_LIBRARY_PATH, undefined);
  assert.strictEqual(winEnv.DYLD_LIBRARY_PATH, undefined);

  // Linux WAV player priority: pw-play > paplay > aplay > ffplay
  assert.strictEqual(speech.detectLinuxWavPlayer((cmd) => cmd === 'pw-play' || cmd === 'aplay').cmd, 'pw-play');
  assert.strictEqual(speech.detectLinuxWavPlayer((cmd) => cmd === 'paplay' || cmd === 'aplay').cmd, 'paplay');
  assert.strictEqual(speech.detectLinuxWavPlayer((cmd) => cmd === 'aplay' || cmd === 'ffplay').cmd, 'aplay');
  assert.strictEqual(speech.detectLinuxWavPlayer((cmd) => cmd === 'ffplay').cmd, 'ffplay');
  assert.strictEqual(speech.detectLinuxWavPlayer(() => false), null);

  // Linux native TTS priority: spd-say > espeak-ng > espeak
  assert.strictEqual(speech.detectLinuxSystemTts((cmd) => cmd === 'spd-say' || cmd === 'espeak-ng'), 'spd-say');
  assert.strictEqual(speech.detectLinuxSystemTts((cmd) => cmd === 'espeak-ng' || cmd === 'espeak'), 'espeak-ng');
  assert.strictEqual(speech.detectLinuxSystemTts((cmd) => cmd === 'espeak'), 'espeak');
  assert.strictEqual(speech.detectLinuxSystemTts(() => false), '');

  // macOS voice selection & native command builders
  const sampleMacVoices = ['Alex', 'Daniel', 'Samantha', 'Tingting', 'Kyoko'];
  assert.strictEqual(speech.pickMacOsVoice('en-US', sampleMacVoices), 'Samantha');
  assert.strictEqual(speech.pickMacOsVoice('en-GB', sampleMacVoices), 'Daniel');
  assert.strictEqual(speech.pickMacOsVoice('zh-CN', sampleMacVoices), 'Tingting');

  const winTtsCmd = speech.buildNativeSystemSpeechCommand({ platform: 'win32', text: 'Hello', locale: 'en-US', rate: 1 });
  assert.strictEqual(winTtsCmd.command, 'powershell.exe');
  assert.strictEqual(winTtsCmd.env.LINGUAFLOW_TTS_LANG, 'en-US');

  const macTtsCmd = speech.buildNativeSystemSpeechCommand({
    platform: 'darwin',
    text: '-hello',
    locale: 'en-GB',
    rate: 0.75,
    macVoices: sampleMacVoices
  });
  assert.strictEqual(macTtsCmd.command, 'say');
  assert.deepStrictEqual(macTtsCmd.args, ['-r', '135', '-v', 'Daniel', ' -hello']);

  const linuxSpdCmd = speech.buildNativeSystemSpeechCommand({
    platform: 'linux',
    text: 'Schedule',
    locale: 'en-GB',
    rate: 1.25,
    linuxTts: 'spd-say'
  });
  assert.strictEqual(linuxSpdCmd.command, 'spd-say');
  assert.deepStrictEqual(linuxSpdCmd.args, ['-w', '-r', '25', '-l', 'en-gb', 'Schedule']);

  const linuxEspeakCmd = speech.buildNativeSystemSpeechCommand({
    platform: 'linux',
    text: '你好',
    locale: 'zh-CN',
    rate: 1,
    linuxTts: 'espeak-ng'
  });
  assert.strictEqual(linuxEspeakCmd.command, 'espeak-ng');
  assert.deepStrictEqual(linuxEspeakCmd.args, ['-v', 'cmn', '-s', '165', '你好']);

  assert.strictEqual(speech.buildNativeSystemSpeechCommand({
    platform: 'linux',
    text: 'Hello',
    locale: 'en-US',
    rate: 1,
    linuxTts: ''
  }), null);

  // OS automation helpers (selection capture, paste replace, shortcut labels)
  assert.strictEqual(platformHelper.detectLinuxInputTool({
    probe: (cmd) => cmd === 'xdotool' || cmd === 'wtype',
    env: { XDG_SESSION_TYPE: 'x11' }
  }), 'xdotool');
  assert.strictEqual(platformHelper.detectLinuxInputTool({
    probe: (cmd) => cmd === 'xdotool' || cmd === 'wtype',
    env: { WAYLAND_DISPLAY: 'wayland-0', XDG_SESSION_TYPE: 'wayland' }
  }), 'wtype');
  assert.strictEqual(platformHelper.detectLinuxInputTool({ probe: () => false, env: {} }), '');

  assert.strictEqual(platformHelper.buildCopyShortcutCommand({ platform: 'win32' }).command, 'powershell.exe');
  assert.strictEqual(platformHelper.buildCopyShortcutCommand({ platform: 'darwin' }).command, 'osascript');
  assert.strictEqual(platformHelper.buildCopyShortcutCommand({ platform: 'linux', linuxTool: 'xdotool' }).command, 'xdotool');
  assert.strictEqual(platformHelper.buildCopyShortcutCommand({ platform: 'linux', linuxTool: 'wtype' }).command, 'wtype');
  assert.strictEqual(platformHelper.buildCopyShortcutCommand({ platform: 'linux', linuxTool: '' }), null);

  assert.strictEqual(platformHelper.buildPasteShortcutCommand({ platform: 'win32' }).command, 'powershell.exe');
  assert.strictEqual(platformHelper.buildPasteShortcutCommand({ platform: 'darwin' }).command, 'osascript');
  assert.strictEqual(platformHelper.buildPasteShortcutCommand({ platform: 'linux', linuxTool: 'xdotool' }).command, 'xdotool');
  assert.strictEqual(platformHelper.buildPasteShortcutCommand({ platform: 'linux', linuxTool: 'wtype' }).command, 'wtype');
  assert.strictEqual(platformHelper.buildPasteShortcutCommand({ platform: 'linux', linuxTool: '' }), null);

  assert.strictEqual(platformHelper.getShortcutHints('darwin').quickInvoke, 'Cmd+Shift+L');
  assert.strictEqual(platformHelper.getShortcutHints('darwin').speakResult, 'Option+S');
  assert.strictEqual(platformHelper.getShortcutHints('linux').quickInvoke, 'Ctrl+Shift+L');
  assert.strictEqual(platformHelper.getShortcutHints('win32').speakResult, 'Alt+S');
  assert.ok(platformHelper.getPasteFailureMessage('darwin').includes('辅助功能'));
  assert.ok(platformHelper.getPasteFailureMessage('linux', { missingTool: true }).includes('xdotool'));

  console.log('Smoke test passed.');
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
