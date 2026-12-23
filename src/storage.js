const fs = require('fs');
const path = require('path');

let dbPath = '';

function defaultSettings() {
  return {
    provider: 'mock',
    defaultTargetLanguage: '英文',
    defaultTone: '自然得体',
    autoBidirectional: true,
    manualTargetLanguage: '中文',
    englishAccent: 'en-US',
    preferOfflineCache: true,
    speechRate: 1.0,
    speechVoice: '',
    speechEngine: 'piper',
    speechEngineUserSelected: false,
    ttsEndpoint: '',
    ttsApiKey: '',
    ttsModel: 'tts-1',
    ttsVoiceUs: 'alloy',
    ttsVoiceUk: 'fable',
    ttsVoiceCn: 'nova',
    modelProvider: 'mock',
    modelName: 'deepseek-v4-flash',
    apiKey: '',
    endpoint: 'https://api.deepseek.com',
    httpProxy: '',
    quickWindowAlwaysOnTop: true
  };
}

function defaultTokenStats() {
  return {
    aiCalls: 0,
    localDictHits: 0,
    cacheHits: 0,
    directSkipHits: 0
  };
}

function nowIso() {
  return new Date().toISOString();
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function init(userDataPath) {
  dbPath = path.join(userDataPath, 'linguaflow-v2-db.json');
  if (!fs.existsSync(dbPath)) {
    writeDb({
      generationRecords: [],
      corpusItems: [],
      settings: defaultSettings(),
      translationCache: {},
      tokenStats: defaultTokenStats(),
      events: []
    });
  }
}

function normalizeDb(rawDb) {
  const migratedCorpus = Array.isArray(rawDb.expressions)
    ? rawDb.expressions.map((item) => ({
      id: item.id || createId('corpus'),
      generationRecordId: item.generationRecordId || '',
      sourceType: item.sourceType || 'smart_translate',
      originalText: item.sourceText || '',
      translatedText: item.englishText || '',
      ideaText: item.ideaText || '',
      polishedChinese: item.polishedChinese || '',
      scene: item.scene || '',
      targetLanguage: item.targetLanguage || '英文',
      detectedLanguage: item.detectedLanguage || '',
      isFavorited: item.isFavorited || item.mastery === '我会用了' || false,
      copyChineseCount: item.copyChineseCount || 0,
      copyForeignCount: item.copyForeignCount || 0,
      createdAt: item.createdAt || nowIso(),
      updatedAt: item.updatedAt || item.createdAt || nowIso()
    }))
    : [];

  const mergedSettings = {
    ...defaultSettings(),
    ...(rawDb.settings || {})
  };
  if (rawDb.settings && !rawDb.settings.speechEngineUserSelected && rawDb.settings.speechEngine === 'system') {
    mergedSettings.speechEngine = 'piper';
  }

  return {
    generationRecords: Array.isArray(rawDb.generationRecords) ? rawDb.generationRecords : [],
    corpusItems: Array.isArray(rawDb.corpusItems) ? rawDb.corpusItems : migratedCorpus,
    settings: mergedSettings,
    translationCache: (rawDb.translationCache && typeof rawDb.translationCache === 'object' && !Array.isArray(rawDb.translationCache))
      ? rawDb.translationCache
      : {},
    tokenStats: {
      ...defaultTokenStats(),
      ...(rawDb.tokenStats || {})
    },
    events: Array.isArray(rawDb.events) ? rawDb.events : []
  };
}

function readDb() {
  if (!dbPath) {
    throw new Error('Storage has not been initialized.');
  }

  try {
    return normalizeDb(JSON.parse(fs.readFileSync(dbPath, 'utf8')));
  } catch (_error) {
    return {
      generationRecords: [],
      corpusItems: [],
      settings: defaultSettings(),
      translationCache: {},
      tokenStats: defaultTokenStats(),
      events: []
    };
  }
}

function writeDb(db) {
  const normalized = normalizeDb(db);
  const dir = path.dirname(dbPath);
  if (dir && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tempPath = `${dbPath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(normalized, null, 2), 'utf8');
  try {
    fs.renameSync(tempPath, dbPath);
  } catch (error) {
    if (error && ['EXDEV', 'EPERM', 'EBUSY'].includes(error.code)) {
      fs.copyFileSync(tempPath, dbPath);
      try {
        fs.unlinkSync(tempPath);
      } catch (_cleanupError) {
        // Ignore temp file cleanup errors.
      }
      return;
    }
    try {
      fs.unlinkSync(tempPath);
    } catch (_cleanupError) {
      // Ignore temp file cleanup errors.
    }
    throw error;
  }
}

function getSettings() {
  return readDb().settings;
}

function updateSettings(patch) {
  const db = readDb();
  const provider = ['mock', 'deepseek', 'openai-compatible'].includes(patch.provider)
    ? patch.provider
    : db.settings.provider;
  const autoBidirectional = typeof patch.autoBidirectional === 'boolean'
    ? patch.autoBidirectional
    : (db.settings.autoBidirectional !== false);
  const allowedManualTargets = ['中文', '英文', '韩文', '日语', '法语', '德语'];
  const manualTargetLanguage = allowedManualTargets.includes(patch.manualTargetLanguage)
    ? patch.manualTargetLanguage
    : (db.settings.manualTargetLanguage || '中文');
  const parsedRate = Number(patch.speechRate);
  const allowedRates = [0.75, 1, 1.25];
  const speechRate = allowedRates.includes(parsedRate)
    ? parsedRate
    : (allowedRates.includes(Number(db.settings.speechRate)) ? Number(db.settings.speechRate) : 1);
  const speechVoice = typeof patch.speechVoice === 'string'
    ? patch.speechVoice.trim()
    : (db.settings.speechVoice || '');
  const englishAccent = ['en-US', 'en-GB'].includes(patch.englishAccent)
    ? patch.englishAccent
    : (['en-US', 'en-GB'].includes(db.settings.englishAccent) ? db.settings.englishAccent : 'en-US');
  const preferOfflineCache = typeof patch.preferOfflineCache === 'boolean'
    ? patch.preferOfflineCache
    : (db.settings.preferOfflineCache !== false);
  const speechEngine = ['system', 'piper', 'openai-tts'].includes(patch.speechEngine)
    ? patch.speechEngine
    : (['system', 'piper', 'openai-tts'].includes(db.settings.speechEngine) ? db.settings.speechEngine : 'piper');
  const speechEngineUserSelected = typeof patch.speechEngineUserSelected === 'boolean'
    ? patch.speechEngineUserSelected
    : (Boolean(patch.speechEngine) || Boolean(db.settings.speechEngineUserSelected));

  db.settings = {
    ...defaultSettings(),
    ...db.settings,
    ...patch,
    autoBidirectional,
    manualTargetLanguage,
    englishAccent,
    preferOfflineCache,
    speechRate,
    speechVoice,
    speechEngine,
    speechEngineUserSelected,
    provider,
    modelProvider: provider
  };
  writeDb(db);
  return db.settings;
}

function createGenerationRecord(record) {
  const db = readDb();
  const time = nowIso();
  const item = {
    id: createId('gen'),
    sourceType: record.sourceType || 'smart_translate',
    inputText: record.inputText || '',
    outputText: record.outputText || '',
    ideaText: record.ideaText || '',
    polishedChinese: record.polishedChinese || '',
    translatedForeign: record.translatedForeign || record.outputText || '',
    targetLanguage: record.targetLanguage || db.settings.defaultTargetLanguage,
    detectedLanguage: record.detectedLanguage || '',
    scene: record.scene || '',
    tone: record.tone || db.settings.defaultTone,
    provider: record.provider || 'Local Mock',
    isStored: Boolean(record.isStored),
    isFavorited: Boolean(record.isFavorited),
    corpusItemId: record.corpusItemId || '',
    createdAt: time
  };

  db.generationRecords.unshift(item);
  writeDb(db);
  return item;
}

function listGenerationRecords() {
  return readDb().generationRecords;
}

function listTodayGenerationRecords() {
  const today = new Date().toISOString().slice(0, 10);
  return readDb().generationRecords.filter((item) => (item.createdAt || '').slice(0, 10) === today);
}

function findCorpusByGeneration(db, generationRecordId) {
  return db.corpusItems.find((item) => item.generationRecordId === generationRecordId);
}

function storeGenerationRecord(generationRecordId, options = {}) {
  const db = readDb();
  const record = db.generationRecords.find((item) => item.id === generationRecordId);
  if (!record) {
    throw new Error('未找到对应的生成记录。');
  }

  let corpus = findCorpusByGeneration(db, generationRecordId);
  const time = nowIso();
  if (!corpus) {
    corpus = {
      id: createId('corpus'),
      generationRecordId: record.id,
      sourceType: record.sourceType,
      originalText: record.inputText || '',
      translatedText: record.translatedForeign || record.outputText || '',
      ideaText: record.ideaText || '',
      polishedChinese: record.polishedChinese || '',
      scene: record.scene || '',
      targetLanguage: record.targetLanguage,
      detectedLanguage: record.detectedLanguage || '',
      isFavorited: Boolean(options.favorite),
      copyChineseCount: 0,
      copyForeignCount: 0,
      createdAt: time,
      updatedAt: time
    };
    db.corpusItems.unshift(corpus);
  } else {
    corpus.updatedAt = time;
    if (options.favorite) corpus.isFavorited = true;
  }

  record.isStored = true;
  record.isFavorited = Boolean(corpus.isFavorited);
  record.corpusItemId = corpus.id;

  writeDb(db);
  return { record, corpus };
}

function unstoreGenerationRecord(generationRecordId) {
  const db = readDb();
  const record = db.generationRecords.find((item) => item.id === generationRecordId);
  if (!record) return { ok: false };

  db.corpusItems = db.corpusItems.filter((item) => item.generationRecordId !== generationRecordId);
  record.isStored = false;
  record.isFavorited = false;
  record.corpusItemId = '';
  writeDb(db);
  return { ok: true, record };
}

function toggleFavoriteByGeneration(generationRecordId) {
  const db = readDb();
  const record = db.generationRecords.find((item) => item.id === generationRecordId);
  if (!record) {
    throw new Error('未找到对应的生成记录。');
  }

  let corpus = findCorpusByGeneration(db, generationRecordId);
  if (!corpus) {
    writeDb(db);
    return storeGenerationRecord(generationRecordId, { favorite: true });
  }

  corpus.isFavorited = !corpus.isFavorited;
  corpus.updatedAt = nowIso();
  record.isStored = true;
  record.isFavorited = corpus.isFavorited;
  record.corpusItemId = corpus.id;
  writeDb(db);
  return { record, corpus };
}

function listCorpusItems() {
  return readDb().corpusItems;
}

function deleteCorpusItem(id) {
  const db = readDb();
  const corpus = db.corpusItems.find((item) => item.id === id);
  if (!corpus) return { ok: false };

  db.corpusItems = db.corpusItems.filter((item) => item.id !== id);
  const record = db.generationRecords.find((item) => item.id === corpus.generationRecordId);
  if (record) {
    record.isStored = false;
    record.isFavorited = false;
    record.corpusItemId = '';
  }
  writeDb(db);
  return { ok: true };
}

function updateCorpusFavorite(id, isFavorited) {
  const db = readDb();
  const corpus = db.corpusItems.find((item) => item.id === id);
  if (!corpus) return null;

  corpus.isFavorited = Boolean(isFavorited);
  corpus.updatedAt = nowIso();
  const record = db.generationRecords.find((item) => item.id === corpus.generationRecordId);
  if (record) {
    record.isStored = true;
    record.isFavorited = corpus.isFavorited;
    record.corpusItemId = corpus.id;
  }
  writeDb(db);
  return corpus;
}

function incrementCopyCount(id, field) {
  const db = readDb();
  const corpus = db.corpusItems.find((item) => item.id === id);
  if (!corpus) return null;
  if (field === 'chinese') corpus.copyChineseCount += 1;
  if (field === 'foreign') corpus.copyForeignCount += 1;
  corpus.updatedAt = nowIso();
  writeDb(db);
  return corpus;
}

function buildTranslationCacheKey({ mode, inputText, targetLanguage, scene, tone }) {
  const normalizedMode = mode === 'scenario_talk' ? 'scenario_talk' : 'translate';
  const rawText = String(inputText || '').trim().replace(/\s+/g, ' ');
  const normalizedText = (/^[a-zA-Z0-9\s'".,?!-]+$/.test(rawText) && rawText.length <= 48)
    ? rawText.toLowerCase()
    : rawText;
  const parts = [normalizedMode, normalizedText, String(targetLanguage || '')];
  if (normalizedMode === 'scenario_talk') {
    parts.push(String(scene || ''), String(tone || ''));
  }
  return parts.join('|');
}

function getCachedTranslation(cacheKey) {
  if (!cacheKey) return null;
  const db = readDb();
  const entry = db.translationCache[cacheKey];
  if (!entry || !entry.result) return null;
  entry.hits = (entry.hits || 0) + 1;
  entry.lastUsedAt = nowIso();
  writeDb(db);
  return entry.result;
}

function setCachedTranslation(cacheKey, result) {
  if (!cacheKey || !result || result.isFallback || result.provider === 'Local Mock') return;
  const db = readDb();
  db.translationCache[cacheKey] = {
    result: {
      mode: result.mode,
      entryType: result.entryType || 'sentence',
      inputText: result.inputText || '',
      ideaText: result.ideaText || '',
      polishedChinese: result.polishedChinese || '',
      outputText: result.outputText || result.translatedForeign || '',
      translatedForeign: result.translatedForeign || result.outputText || '',
      phonetic: result.phonetic || '',
      phoneticUs: result.phoneticUs || '',
      phoneticUk: result.phoneticUk || '',
      definitions: Array.isArray(result.definitions) ? result.definitions : [],
      example: result.example || null,
      scene: result.scene || '',
      tone: result.tone || '',
      targetLanguage: result.targetLanguage || '',
      detectedLanguage: result.detectedLanguage || '',
      provider: result.provider || ''
    },
    hits: 0,
    updatedAt: nowIso(),
    lastUsedAt: nowIso()
  };

  const keys = Object.keys(db.translationCache);
  if (keys.length > 1000) {
    keys
      .sort((a, b) => String(db.translationCache[a].lastUsedAt || '').localeCompare(String(db.translationCache[b].lastUsedAt || '')))
      .slice(0, keys.length - 1000)
      .forEach((oldKey) => {
        delete db.translationCache[oldKey];
      });
  }
  writeDb(db);
}

function clearTranslationCache() {
  const db = readDb();
  db.translationCache = {};
  writeDb(db);
  return { ok: true };
}

function recordTokenMetric(kind) {
  if (!['aiCalls', 'localDictHits', 'cacheHits', 'directSkipHits'].includes(kind)) return;
  const db = readDb();
  db.tokenStats[kind] = (db.tokenStats[kind] || 0) + 1;
  writeDb(db);
}

function getTokenStats() {
  const db = readDb();
  return {
    ...defaultTokenStats(),
    ...db.tokenStats,
    cacheCount: Object.keys(db.translationCache || {}).length
  };
}

function addEvent(type, payload) {
  const db = readDb();
  db.events.unshift({
    id: createId('event'),
    type,
    payload: payload || {},
    createdAt: nowIso()
  });
  db.events = db.events.slice(0, 500);
  writeDb(db);
}

module.exports = {
  init,
  getSettings,
  updateSettings,
  createGenerationRecord,
  listGenerationRecords,
  listTodayGenerationRecords,
  storeGenerationRecord,
  unstoreGenerationRecord,
  toggleFavoriteByGeneration,
  listCorpusItems,
  deleteCorpusItem,
  updateCorpusFavorite,
  incrementCopyCount,
  buildTranslationCacheKey,
  getCachedTranslation,
  setCachedTranslation,
  clearTranslationCache,
  recordTokenMetric,
  getTokenStats,
  addEvent
};
