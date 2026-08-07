const fs = require('fs');
const path = require('path');

let dbPath = '';

function defaultSettings() {
  return {
    provider: 'mock',
    defaultTargetLanguage: '英文',
    defaultTone: '自然得体',
    modelProvider: 'mock',
    modelName: 'deepseek-v4-flash',
    apiKey: '',
    endpoint: 'https://api.deepseek.com',
    httpProxy: '',
    quickWindowAlwaysOnTop: true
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

  return {
    generationRecords: Array.isArray(rawDb.generationRecords) ? rawDb.generationRecords : [],
    corpusItems: Array.isArray(rawDb.corpusItems) ? rawDb.corpusItems : migratedCorpus,
    settings: {
      ...defaultSettings(),
      ...(rawDb.settings || {})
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
      events: []
    };
  }
}

function writeDb(db) {
  const normalized = normalizeDb(db);
  const tempPath = `${dbPath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(normalized, null, 2), 'utf8');
  fs.renameSync(tempPath, dbPath);
}

function getSettings() {
  return readDb().settings;
}

function updateSettings(patch) {
  const db = readDb();
  const provider = ['mock', 'deepseek', 'openai-compatible'].includes(patch.provider)
    ? patch.provider
    : db.settings.provider;

  db.settings = {
    ...defaultSettings(),
    ...db.settings,
    ...patch,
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
  addEvent
};
