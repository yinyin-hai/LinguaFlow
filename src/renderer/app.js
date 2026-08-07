const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const dom = {
  quickShell: $('#quickShell'),
  assistantShell: $('#assistantShell'),
  toast: $('#toast'),
  openAssistantButton: $('#openAssistantButton'),
  quickOpenAssistantInline: $('#quickOpenAssistantInline'),
  backToQuickButton: $('#backToQuickButton'),
  quickInput: $('#quickInput'),
  quickGenerateButton: $('#quickGenerateButton'),
  quickClearButton: $('#quickClearButton'),
  quickResult: $('#quickResult'),
  quickResultTitle: $('#quickResultTitle'),
  quickResultStatus: $('#quickResultStatus'),
  quickLanguageMeta: $('#quickLanguageMeta'),
  quickLoading: $('#quickLoading'),
  quickResultBody: $('#quickResultBody'),
  quickCopyButton: $('#quickCopyButton'),
  quickStoreButton: $('#quickStoreButton'),
  smartTranslateInput: $('#smartTranslateInput'),
  smartTranslateGenerateButton: $('#smartTranslateGenerateButton'),
  smartTranslateClearButton: $('#smartTranslateClearButton'),
  smartTranslateOutput: $('#smartTranslateOutput'),
  smartTranslateStoreState: $('#smartTranslateStoreState'),
  smartTranslateCopyButton: $('#smartTranslateCopyButton'),
  smartTranslateFavoriteButton: $('#smartTranslateFavoriteButton'),
  smartTranslateStoreButton: $('#smartTranslateStoreButton'),
  scenarioIdeaInput: $('#scenarioIdeaInput'),
  scenarioSceneSelect: $('#scenarioSceneSelect'),
  scenarioToneSelect: $('#scenarioToneSelect'),
  scenarioGenerateButton: $('#scenarioGenerateButton'),
  scenarioClearButton: $('#scenarioClearButton'),
  scenarioOutput: $('#scenarioOutput'),
  scenarioStoreState: $('#scenarioStoreState'),
  scenarioCopyCnButton: $('#scenarioCopyCnButton'),
  scenarioCopyForeignButton: $('#scenarioCopyForeignButton'),
  scenarioFavoriteButton: $('#scenarioFavoriteButton'),
  scenarioStoreButton: $('#scenarioStoreButton'),
  corpusCount: $('#corpusCount'),
  corpusSearchInput: $('#corpusSearchInput'),
  sourceFilter: $('#sourceFilter'),
  sceneFilter: $('#sceneFilter'),
  corpusList: $('#corpusList'),
  defaultTargetLanguage: $('#defaultTargetLanguage'),
  defaultTone: $('#defaultTone'),
  toggleApiButton: $('#toggleApiButton'),
  apiFields: $('#apiFields'),
  providerSelect: $('#providerSelect'),
  modelNameInput: $('#modelNameInput'),
  apiKeyInput: $('#apiKeyInput'),
  endpointInput: $('#endpointInput'),
  saveSettingsButton: $('#saveSettingsButton'),
  confirmModal: $('#confirmModal'),
  cancelDeleteButton: $('#cancelDeleteButton'),
  confirmDeleteButton: $('#confirmDeleteButton')
};

const sourceLabels = {
  quick_translate: '即刻译',
  smart_translate: '即刻译',
  scenario_talk: '场景话术'
};

let settings = null;
let toastTimer = null;
let activeMainSection = 'generate';
let activeSmartTab = 'smartTranslate';
let activeCorpusView = 'all';
let corpusItems = [];
let todayRecords = [];
let pendingDeleteCorpusId = '';
let quickResizeFrame = 0;

const QUICK_LAYOUT = {
  inputMinHeight: 38,
  inputMaxHeight: 96,
  resultMinHeight: 50,
  resultMaxHeight: 220,
  shellPaddingBottom: 8
};

const sessions = {
  quick: emptySession(),
  smartTranslate: emptySession(),
  scenario: emptySession()
};

function emptySession() {
  return {
    record: null,
    result: null,
    inputText: ''
  };
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 1600);
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function normalizeText(value) {
  return String(value || '').trim();
}

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function getDefaultTargetLanguage() {
  return settings && settings.defaultTargetLanguage ? settings.defaultTargetLanguage : '英文';
}

function getDefaultTone() {
  return settings && settings.defaultTone ? settings.defaultTone : '自然得体';
}

function sourceLabel(sourceType) {
  return sourceLabels[sourceType] || '即刻译';
}

function targetExpressionTitle(language) {
  return `推荐${language || getDefaultTargetLanguage()}表达`;
}

function setVisible(element, visible) {
  if (element) element.classList.toggle('hidden', !visible);
}

function buildSession(result, record, inputText, mode) {
  return {
    record,
    result,
    inputText: normalizeText(inputText || result.inputText || result.ideaText),
    targetLanguage: result.targetLanguage || getDefaultTargetLanguage(),
    mode: mode || result.mode || (record && record.sourceType) || ''
  };
}

function getSessionMode(session) {
  return session.mode || (session.result && session.result.mode) || (session.record && session.record.sourceType) || '';
}

function isSessionValid(session, inputText, options = {}) {
  if (!session || !session.result || !session.record) return false;
  const currentInputText = normalizeText(inputText);
  const sessionInputText = normalizeText(session.inputText || session.result.inputText || session.result.ideaText);
  const targetLanguage = options.targetLanguage || getDefaultTargetLanguage();
  const sessionTargetLanguage = session.targetLanguage || session.result.targetLanguage || session.record.targetLanguage;
  const allowedModes = options.allowedModes || [];
  const sessionMode = getSessionMode(session);

  return Boolean(
    currentInputText
    && sessionInputText === currentInputText
    && sessionTargetLanguage === targetLanguage
    && (!allowedModes.length || allowedModes.includes(sessionMode))
  );
}

function scrollToTop(element) {
  if (!element) return;
  element.scrollTop = 0;
}

function resetGenerateScroll() {
  scrollToTop($('#smartTranslateTab'));
  scrollToTop($('#scenarioTalkTab'));
  scrollToTop(dom.smartTranslateOutput);
  scrollToTop(dom.scenarioOutput);
}

function resetSectionScroll(section) {
  const target = $(`#${section}Section`);
  scrollToTop(target);

  if (section === 'generate') resetGenerateScroll();
  if (section === 'corpus') scrollToTop(dom.corpusList);
  if (section === 'settings') scrollToTop($('.settings-scroll'));
}

function renderCorpusListAtTop() {
  renderCorpusList();
  scrollToTop(dom.corpusList);
}

function resizeQuickInput() {
  dom.quickInput.style.height = `${QUICK_LAYOUT.inputMinHeight}px`;
  const nextHeight = Math.min(
    Math.max(dom.quickInput.scrollHeight, QUICK_LAYOUT.inputMinHeight),
    QUICK_LAYOUT.inputMaxHeight
  );
  dom.quickInput.style.height = `${nextHeight}px`;
  dom.quickInput.classList.toggle('is-scrollable', dom.quickInput.scrollHeight > nextHeight + 1);
}

function resizeQuickResult() {
  const bodyHeight = dom.quickLoading.classList.contains('hidden')
    ? dom.quickResultBody.scrollHeight
    : QUICK_LAYOUT.resultMinHeight;
  const nextHeight = Math.min(
    Math.max(bodyHeight, QUICK_LAYOUT.resultMinHeight),
    QUICK_LAYOUT.resultMaxHeight
  );
  dom.quickResult.style.height = `${nextHeight}px`;
  dom.quickResult.classList.toggle('is-scrollable', bodyHeight > nextHeight + 1);
}

function updateQuickWindowHeight() {
  if (dom.quickShell.classList.contains('hidden')) return;

  resizeQuickInput();
  resizeQuickResult();

  const frame = $('.quick-frame');
  const actions = $('.quick-actions');
  if (!frame || !actions || !window.linguaFlow.resizeQuickWindow) return;

  const frameStyle = getComputedStyle(frame);
  const paddingBottom = parseFloat(frameStyle.paddingBottom) || 0;
  const desiredContentHeight = Math.ceil(
    frame.offsetTop
    + actions.offsetTop
    + actions.offsetHeight
    + paddingBottom
    + QUICK_LAYOUT.shellPaddingBottom
  );
  window.linguaFlow.resizeQuickWindow(desiredContentHeight);
}

function scheduleQuickWindowResize() {
  cancelAnimationFrame(quickResizeFrame);
  quickResizeFrame = requestAnimationFrame(updateQuickWindowHeight);
}

function showQuickShell() {
  dom.quickShell.classList.remove('hidden');
  dom.assistantShell.classList.add('hidden');
  Promise.resolve(window.linguaFlow.setWindowMode('quick')).finally(scheduleQuickWindowResize);
  setTimeout(scheduleQuickWindowResize, 120);
  setTimeout(() => dom.quickInput.focus(), 80);
}

function showAssistantShell(section = 'generate', smartTab = 'smartTranslate') {
  dom.quickShell.classList.add('hidden');
  dom.assistantShell.classList.remove('hidden');
  window.linguaFlow.setWindowMode('assistant');
  switchMainSection(section);
  if (section === 'generate') switchSmartTab(smartTab);
}

function switchMainSection(section) {
  activeMainSection = section;
  $$('.nav-item').forEach((button) => {
    button.classList.toggle('active', button.dataset.section === section);
  });
  $$('.panel-section').forEach((panel) => panel.classList.remove('active'));
  const target = $(`#${section}Section`);
  if (target) target.classList.add('active');
  resetSectionScroll(section);
  if (section === 'corpus') loadCorpus().then(() => scrollToTop(dom.corpusList));
  if (section === 'settings') renderSettings();
}

function switchSmartTab(tab) {
  activeSmartTab = tab;
  $$('[data-smart-tab]').forEach((button) => {
    button.classList.toggle('active', button.dataset.smartTab === tab);
  });
  $('#smartTranslateTab').classList.toggle('active', tab === 'smartTranslate');
  $('#scenarioTalkTab').classList.toggle('active', tab === 'scenarioTalk');
  resetGenerateScroll();
  setTimeout(() => {
    if (tab === 'scenarioTalk') dom.scenarioIdeaInput.focus();
    else dom.smartTranslateInput.focus();
  }, 60);
}

function switchCorpusView(view) {
  activeCorpusView = view;
  $$('[data-corpus-view]').forEach((button) => {
    button.classList.toggle('active', button.dataset.corpusView === view);
  });
  loadCorpus().then(() => scrollToTop(dom.corpusList));
}

function setButtonLoading(button, loading, label) {
  if (!button) return;
  if (loading) {
    button.dataset.originalText = button.textContent;
    button.textContent = label || '生成中...';
    button.disabled = true;
    return;
  }
  if (button.dataset.originalText) button.textContent = button.dataset.originalText;
  button.disabled = false;
}

function renderRecordState(record, storeButton, favoriteButton, stateChip) {
  const isStored = Boolean(record && record.isStored);
  const isFavorited = Boolean(record && record.isFavorited);
  if (stateChip) {
    stateChip.textContent = isStored ? (isFavorited ? '已收藏' : '已存入') : '未存入';
    stateChip.classList.toggle('is-positive', isStored);
  }
  if (storeButton) {
    storeButton.disabled = !record;
    storeButton.textContent = isStored ? '已存入' : '存入';
    storeButton.classList.toggle('is-selected', isStored);
  }
  if (favoriteButton) {
    favoriteButton.disabled = !record;
    favoriteButton.innerHTML = `<span class="favorite-star ${isFavorited ? 'active' : ''}" aria-hidden="true">★</span><span>${isFavorited ? '已收藏' : '收藏'}</span>`;
    favoriteButton.classList.toggle('is-favorited', isFavorited);
  }
}

function renderQuickEmpty(message = '译文会在这里秒级呈现。') {
  sessions.quick = emptySession();
  dom.quickResult.classList.add('is-empty');
  dom.quickLoading.classList.add('hidden');
  dom.quickResultStatus.textContent = '未生成';
  dom.quickResultBody.innerHTML = `<p class="empty-text">${escapeHtml(message)}</p>`;
  dom.quickCopyButton.disabled = true;
  dom.quickStoreButton.disabled = true;
  dom.quickStoreButton.textContent = '未存入';
  dom.quickStoreButton.classList.remove('is-selected');
  scheduleQuickWindowResize();
}

function renderQuickLoading() {
  sessions.quick = emptySession();
  dom.quickResult.classList.remove('is-empty');
  dom.quickResultStatus.textContent = '生成中';
  dom.quickLoading.classList.remove('hidden');
  dom.quickResultBody.innerHTML = '';
  dom.quickCopyButton.disabled = true;
  dom.quickStoreButton.disabled = true;
  dom.quickStoreButton.textContent = '未存入';
  dom.quickStoreButton.classList.remove('is-selected');
  scheduleQuickWindowResize();
}

function renderQuickResult(result, record) {
  sessions.quick = buildSession(result, record, result.inputText || dom.quickInput.value, 'quick_translate');
  dom.quickResult.classList.remove('is-empty');
  dom.quickLoading.classList.add('hidden');
  dom.quickResultStatus.textContent = '已生成';
  dom.quickLanguageMeta.textContent = `目标语言：${result.targetLanguage || getDefaultTargetLanguage()}`;
  dom.quickResultTitle.textContent = targetExpressionTitle(result.targetLanguage || getDefaultTargetLanguage());
  dom.quickResultBody.innerHTML = `
    <div class="translation-block">
      <span class="language-badge">${escapeHtml(result.targetLanguage || getDefaultTargetLanguage())}</span>
      <p>${escapeHtml(result.translatedForeign || result.outputText)}</p>
    </div>
  `;
  dom.quickCopyButton.disabled = false;
  renderRecordState(record, dom.quickStoreButton, null, null);
  scheduleQuickWindowResize();
}

function renderSmartTranslateEmpty(message = '生成结果会显示为单条目标语言译文。') {
  sessions.smartTranslate = emptySession();
  dom.smartTranslateOutput.classList.add('empty-zone');
  dom.smartTranslateOutput.classList.remove('has-copy-action');
  dom.smartTranslateOutput.innerHTML = escapeHtml(message);
  dom.smartTranslateCopyButton.disabled = true;
  setVisible(dom.smartTranslateCopyButton, false);
  renderRecordState(null, dom.smartTranslateStoreButton, dom.smartTranslateFavoriteButton, dom.smartTranslateStoreState);
}

function renderSmartTranslateLoading() {
  sessions.smartTranslate = emptySession();
  dom.smartTranslateOutput.classList.remove('empty-zone');
  dom.smartTranslateOutput.classList.remove('has-copy-action');
  dom.smartTranslateOutput.innerHTML = loadingMarkup('正在生成译文...');
  renderRecordState(null, dom.smartTranslateStoreButton, dom.smartTranslateFavoriteButton, dom.smartTranslateStoreState);
  dom.smartTranslateCopyButton.disabled = true;
  setVisible(dom.smartTranslateCopyButton, false);
}

function renderSmartTranslateResult(result, record) {
  sessions.smartTranslate = buildSession(result, record, result.inputText || dom.smartTranslateInput.value, 'smart_translate');
  dom.smartTranslateOutput.classList.remove('empty-zone');
  dom.smartTranslateOutput.classList.add('has-copy-action');
  dom.smartTranslateOutput.innerHTML = `
    <div class="translation-block">
      <span class="language-badge">${escapeHtml(result.targetLanguage || getDefaultTargetLanguage())}</span>
      <p>${escapeHtml(result.translatedForeign || result.outputText)}</p>
    </div>
  `;
  dom.smartTranslateCopyButton.disabled = false;
  setVisible(dom.smartTranslateCopyButton, true);
  renderRecordState(record, dom.smartTranslateStoreButton, dom.smartTranslateFavoriteButton, dom.smartTranslateStoreState);
}

function renderScenarioEmpty(message = '系统会输出中文润色版和目标外语表达。') {
  sessions.scenario = emptySession();
  dom.scenarioOutput.classList.add('empty-zone');
  dom.scenarioOutput.classList.remove('has-copy-action');
  dom.scenarioOutput.innerHTML = escapeHtml(message);
  dom.scenarioCopyCnButton.disabled = true;
  dom.scenarioCopyForeignButton.disabled = true;
  setVisible(dom.scenarioCopyCnButton, false);
  setVisible(dom.scenarioCopyForeignButton, false);
  renderRecordState(null, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
}

function renderScenarioLoading() {
  sessions.scenario = emptySession();
  dom.scenarioOutput.classList.remove('empty-zone');
  dom.scenarioOutput.classList.remove('has-copy-action');
  dom.scenarioOutput.innerHTML = loadingMarkup('正在生成推荐话术...');
  dom.scenarioCopyCnButton.disabled = true;
  dom.scenarioCopyForeignButton.disabled = true;
  setVisible(dom.scenarioCopyCnButton, false);
  setVisible(dom.scenarioCopyForeignButton, false);
  renderRecordState(null, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
}

function renderScenarioResult(result, record) {
  sessions.scenario = buildSession(result, record, result.ideaText || result.inputText || dom.scenarioIdeaInput.value, 'scenario_talk');
  dom.scenarioOutput.classList.remove('empty-zone');
  dom.scenarioOutput.classList.remove('has-copy-action');
  dom.scenarioOutput.innerHTML = `
    <div class="dual-output scenario-block">
      <div class="language-panel scenario-line">
        <span class="language-badge">中文</span>
        <p>${escapeHtml(result.polishedChinese)}</p>
        <span class="scenario-copy-slot" data-scenario-copy="cn"></span>
      </div>
      <div class="language-panel scenario-line highlighted">
        <span class="language-badge">${escapeHtml(result.targetLanguage || getDefaultTargetLanguage())}</span>
        <p>${escapeHtml(result.translatedForeign || result.outputText)}</p>
        <span class="scenario-copy-slot" data-scenario-copy="foreign"></span>
      </div>
    </div>
    <div class="mini-meta">
      <span>${escapeHtml(result.scene || '未指定场景')}</span>
      <span>${escapeHtml(result.tone || getDefaultTone())}</span>
    </div>
  `;
  dom.scenarioCopyCnButton.disabled = false;
  dom.scenarioCopyForeignButton.disabled = false;
  setVisible(dom.scenarioCopyCnButton, true);
  setVisible(dom.scenarioCopyForeignButton, true);
  const cnCopySlot = $('[data-scenario-copy="cn"]');
  const foreignCopySlot = $('[data-scenario-copy="foreign"]');
  if (cnCopySlot) cnCopySlot.appendChild(dom.scenarioCopyCnButton);
  if (foreignCopySlot) foreignCopySlot.appendChild(dom.scenarioCopyForeignButton);
  renderRecordState(record, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
}

function loadingMarkup(text) {
  return `
    <div class="loading-state">
      <span class="spinner" aria-hidden="true"></span>
      <span>${escapeHtml(text)}</span>
    </div>
  `;
}

async function generateQuick(auto = false) {
  const inputText = normalizeText(dom.quickInput.value);
  if (!inputText) {
    if (!auto) showToast('请输入或选中需要翻译的文本');
    dom.quickInput.focus();
    return;
  }

  renderQuickLoading();
  setButtonLoading(dom.quickGenerateButton, true, '生成中...');
  try {
    const response = await window.linguaFlow.generate({
      mode: 'quick_translate',
      sourceType: 'quick_translate',
      inputText,
      targetLanguage: getDefaultTargetLanguage(),
      allowMockFallback: true
    });
    renderQuickResult(response.result, response.record);
    showToast('快捷译已生成');
  } catch (error) {
    renderQuickEmpty(error.message || '生成失败，请稍后重试。');
    showToast('生成失败');
  } finally {
    setButtonLoading(dom.quickGenerateButton, false);
  }
}

async function generateSmartTranslate() {
  const inputText = normalizeText(dom.smartTranslateInput.value);
  if (!inputText) {
    showToast('请先输入原句');
    dom.smartTranslateInput.focus();
    return;
  }

  renderSmartTranslateLoading();
  setButtonLoading(dom.smartTranslateGenerateButton, true, '直译中...');
  try {
    const response = await window.linguaFlow.generate({
      mode: 'smart_translate',
      sourceType: 'smart_translate',
      inputText,
      targetLanguage: getDefaultTargetLanguage(),
      allowMockFallback: true
    });
    renderSmartTranslateResult(response.result, response.record);
    showToast('译文已生成');
  } catch (error) {
    renderSmartTranslateEmpty(error.message || '生成失败，请稍后重试。');
    showToast('生成失败');
  } finally {
    setButtonLoading(dom.smartTranslateGenerateButton, false);
  }
}

async function generateScenarioTalk() {
  const ideaText = normalizeText(dom.scenarioIdeaInput.value);
  if (!ideaText) {
    showToast('请先输入你的想法');
    dom.scenarioIdeaInput.focus();
    return;
  }

  renderScenarioLoading();
  setButtonLoading(dom.scenarioGenerateButton, true, '生成中...');
  try {
    const response = await window.linguaFlow.generate({
      mode: 'scenario_talk',
      sourceType: 'scenario_talk',
      ideaText,
      inputText: ideaText,
      scene: dom.scenarioSceneSelect.value,
      tone: dom.scenarioToneSelect.value || getDefaultTone(),
      targetLanguage: getDefaultTargetLanguage(),
      allowMockFallback: true
    });
    renderScenarioResult(response.result, response.record);
    showToast('场景话术已生成');
  } catch (error) {
    renderScenarioEmpty(error.message || '生成失败，请稍后重试。');
    showToast('生成失败');
  } finally {
    setButtonLoading(dom.scenarioGenerateButton, false);
  }
}

function replaceSessionRecord(record) {
  Object.keys(sessions).forEach((key) => {
    if (sessions[key].record && sessions[key].record.id === record.id) {
      sessions[key].record = record;
    }
  });
  if (sessions.quick.record) renderRecordState(sessions.quick.record, dom.quickStoreButton, null, null);
  if (sessions.smartTranslate.record) {
    renderRecordState(
      sessions.smartTranslate.record,
      dom.smartTranslateStoreButton,
      dom.smartTranslateFavoriteButton,
      dom.smartTranslateStoreState
    );
  }
  if (sessions.scenario.record) {
    renderRecordState(sessions.scenario.record, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
  }
}

async function toggleStore(sessionKey) {
  const session = sessions[sessionKey];
  if (!session.record) {
    showToast('还没有可存入的生成结果');
    return;
  }

  if (session.record.isStored) {
    const response = await window.linguaFlow.unstoreGenerationRecord(session.record.id);
    if (response && response.record) replaceSessionRecord(response.record);
    showToast('已取消存入');
  } else {
    const response = await window.linguaFlow.storeGenerationRecord(session.record.id, {});
    replaceSessionRecord(response.record);
    showToast('已存入语料库');
  }
  await loadCorpus(false);
}

async function toggleFavorite(sessionKey) {
  const session = sessions[sessionKey];
  if (!session.record) {
    showToast('还没有可收藏的生成结果');
    return;
  }

  const response = await window.linguaFlow.toggleFavoriteGeneration(session.record.id);
  replaceSessionRecord(response.record);
  showToast(response.record.isFavorited ? '已收藏并存入语料库' : '已取消收藏');
  await loadCorpus(false);
}

async function copyText(text, message) {
  const value = normalizeText(text);
  if (!value) {
    showToast('暂无可复制内容');
    return;
  }
  await window.linguaFlow.copyText(value);
  showToast(message || '已复制');
}

async function copySessionForeign(sessionKey) {
  const session = sessions[sessionKey];
  const text = session.result && (session.result.translatedForeign || session.result.outputText);
  await copyText(text, '已复制外语表达');
}

async function copyScenarioChinese() {
  const text = sessions.scenario.result && sessions.scenario.result.polishedChinese;
  await copyText(text, '已复制中文润色版');
}

async function loadCorpus(render = true) {
  const [items, records] = await Promise.all([
    window.linguaFlow.listCorpusItems(),
    window.linguaFlow.listTodayGenerationRecords()
  ]);
  corpusItems = Array.isArray(items) ? items : [];
  todayRecords = Array.isArray(records) ? records : [];
  if (render) renderCorpusList();
}

function filterRows(rows) {
  const query = normalizeText(dom.corpusSearchInput.value).toLowerCase();
  const source = dom.sourceFilter.value;
  const scene = dom.sceneFilter.value;

  return rows.filter((item) => {
    const haystack = [
      item.originalText,
      item.translatedText,
      item.inputText,
      item.outputText,
      item.ideaText,
      item.polishedChinese,
      item.translatedForeign,
      item.scene,
      item.tone
    ].join(' ').toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesSource = !source
      || (source === 'instant_translate' && ['quick_translate', 'smart_translate'].includes(item.sourceType))
      || item.sourceType === source;
    const matchesScene = !scene || item.scene === scene;
    return matchesQuery && matchesSource && matchesScene;
  });
}

function renderCorpusList() {
  const allCount = corpusItems.length;
  const favoriteCount = corpusItems.filter((item) => item.isFavorited).length;
  const todayCount = todayRecords.length;
  const countByView = { all: allCount, favorite: favoriteCount, today: todayCount };
  $$('[data-corpus-view]').forEach((button) => {
    const badge = button.querySelector('span');
    if (badge) badge.textContent = countByView[button.dataset.corpusView] || 0;
  });

  let rows = [];
  if (activeCorpusView === 'favorite') {
    rows = corpusItems.filter((item) => item.isFavorited);
  } else if (activeCorpusView === 'today') {
    rows = todayRecords;
  } else {
    rows = corpusItems;
  }

  rows = filterRows(rows);
  const totalLabel = activeCorpusView === 'today'
    ? `${rows.length} 条今日生成`
    : `${rows.length} 条语料`;
  dom.corpusCount.textContent = totalLabel;

  if (!rows.length) {
    dom.corpusList.innerHTML = `
      <article class="empty-corpus">
        <strong>${activeCorpusView === 'today' ? '今天还没有生成记录' : '暂无匹配语料'}</strong>
        <p>${activeCorpusView === 'today' ? '使用快捷译或场景话术后，今日生成内容会自动出现在这里。' : '存入或收藏表达后，它们会沉淀为可复用语料。'}</p>
      </article>
    `;
    return;
  }

  dom.corpusList.innerHTML = rows.map((item) => {
    if (activeCorpusView === 'today') return renderGenerationRecordCard(item);
    return renderCorpusCard(item);
  }).join('');
}

function renderCorpusCard(item) {
  const isScenario = item.sourceType === 'scenario_talk';
  const chinese = isScenario ? item.polishedChinese : item.originalText;
  const foreign = isScenario ? item.translatedText : item.translatedText;
  const idea = isScenario && item.ideaText ? `
    <div class="corpus-text idea-text">
      <span>想法</span>
      <p>${escapeHtml(item.ideaText)}</p>
    </div>
  ` : '';
  return `
    <article class="corpus-card" data-id="${escapeHtml(item.id)}" data-kind="corpus">
      <div class="card-meta-line">
        <span class="source-chip">${escapeHtml(sourceLabel(item.sourceType))}</span>
        ${item.scene ? `<span>${escapeHtml(item.scene)}</span>` : ''}
        <span>${escapeHtml(formatDate(item.createdAt))}</span>
        <button class="star-button ${item.isFavorited ? 'active' : ''}" type="button" data-action="toggle-corpus-favorite" aria-label="收藏">★</button>
      </div>
      ${idea}
      ${chinese ? `
        <div class="corpus-text">
          <span>中文</span>
          <p>${escapeHtml(chinese)}</p>
        </div>
      ` : ''}
      <div class="corpus-text foreign">
        <span>${escapeHtml(item.targetLanguage || getDefaultTargetLanguage())}</span>
        <p>${escapeHtml(foreign)}</p>
      </div>
      <div class="card-actions">
        <button class="btn" type="button" data-action="copy-corpus-cn">复制中文</button>
        <button class="btn btn-primary" type="button" data-action="copy-corpus-foreign">复制外语</button>
        <button class="btn btn-danger" type="button" data-action="delete-corpus">删除</button>
      </div>
    </article>
  `;
}

function renderGenerationRecordCard(item) {
  const isScenario = item.sourceType === 'scenario_talk';
  const chinese = isScenario ? item.polishedChinese : item.inputText;
  const foreign = item.translatedForeign || item.outputText;
  const idea = isScenario && item.ideaText ? `
    <div class="corpus-text idea-text">
      <span>想法</span>
      <p>${escapeHtml(item.ideaText)}</p>
    </div>
  ` : '';
  return `
    <article class="corpus-card today-card" data-id="${escapeHtml(item.id)}" data-kind="record">
      <div class="card-meta-line">
        <span class="source-chip">${escapeHtml(sourceLabel(item.sourceType))}</span>
        ${item.scene ? `<span>${escapeHtml(item.scene)}</span>` : ''}
        <span>${escapeHtml(formatDate(item.createdAt))}</span>
        <span class="state-dot ${item.isStored ? 'stored' : ''}">${item.isStored ? '已存入' : '未存入'}</span>
      </div>
      ${idea}
      ${chinese ? `
        <div class="corpus-text">
          <span>中文</span>
          <p>${escapeHtml(chinese)}</p>
        </div>
      ` : ''}
      <div class="corpus-text foreign">
        <span>${escapeHtml(item.targetLanguage || getDefaultTargetLanguage())}</span>
        <p>${escapeHtml(foreign)}</p>
      </div>
      <div class="card-actions">
        <button class="btn" type="button" data-action="copy-record-cn">复制中文</button>
        <button class="btn btn-primary" type="button" data-action="copy-record-foreign">复制外语</button>
        <button class="btn ${item.isStored ? 'is-selected' : ''}" type="button" data-action="store-record">${item.isStored ? '已存入' : '存入'}</button>
        <button class="btn ${item.isFavorited ? 'is-favorited' : ''}" type="button" data-action="favorite-record"><span class="favorite-star ${item.isFavorited ? 'active' : ''}" aria-hidden="true">★</span>${item.isFavorited ? '已收藏' : '收藏'}</button>
      </div>
    </article>
  `;
}

function findCorpusItem(id) {
  return corpusItems.find((item) => item.id === id);
}

function findTodayRecord(id) {
  return todayRecords.find((item) => item.id === id);
}

async function handleCorpusClick(event) {
  const button = event.target.closest('[data-action]');
  const card = event.target.closest('.corpus-card');
  if (!button || !card) return;

  const action = button.dataset.action;
  if (card.dataset.kind === 'corpus') {
    const item = findCorpusItem(card.dataset.id);
    if (!item) return;

    if (action === 'copy-corpus-cn') {
      await copyText(item.polishedChinese || item.originalText || item.ideaText, '已复制中文内容');
      await window.linguaFlow.incrementCopyCount(item.id, 'chinese');
    }
    if (action === 'copy-corpus-foreign') {
      await copyText(item.translatedText, '已复制外语表达');
      await window.linguaFlow.incrementCopyCount(item.id, 'foreign');
    }
    if (action === 'toggle-corpus-favorite') {
      await window.linguaFlow.updateCorpusFavorite(item.id, !item.isFavorited);
      showToast(item.isFavorited ? '已取消收藏' : '已收藏');
    }
    if (action === 'delete-corpus') {
      pendingDeleteCorpusId = item.id;
      dom.confirmModal.classList.remove('hidden');
      button.blur();
      return;
    }
    await loadCorpus();
    return;
  }

  const record = findTodayRecord(card.dataset.id);
  if (!record) return;
  if (action === 'copy-record-cn') {
    await copyText(record.polishedChinese || record.inputText || record.ideaText, '已复制中文内容');
  }
  if (action === 'copy-record-foreign') {
    await copyText(record.translatedForeign || record.outputText, '已复制外语表达');
  }
  if (action === 'store-record') {
    const response = record.isStored
      ? await window.linguaFlow.unstoreGenerationRecord(record.id)
      : await window.linguaFlow.storeGenerationRecord(record.id, {});
    if (response && response.record) replaceSessionRecord(response.record);
    showToast(record.isStored ? '已取消存入' : '已存入语料库');
  }
  if (action === 'favorite-record') {
    const response = await window.linguaFlow.toggleFavoriteGeneration(record.id);
    if (response && response.record) replaceSessionRecord(response.record);
    showToast(response.record.isFavorited ? '已收藏并存入语料库' : '已取消收藏');
  }
  await loadCorpus();
}

async function confirmDeleteCorpus() {
  if (!pendingDeleteCorpusId) return;
  await window.linguaFlow.deleteCorpusItem(pendingDeleteCorpusId);
  pendingDeleteCorpusId = '';
  dom.confirmModal.classList.add('hidden');
  await loadCorpus();
  showToast('已删除语料');
}

function cancelDeleteCorpus() {
  pendingDeleteCorpusId = '';
  dom.confirmModal.classList.add('hidden');
}

function renderSettings() {
  if (!settings) return;
  dom.defaultTargetLanguage.value = settings.defaultTargetLanguage || '英文';
  dom.defaultTone.value = settings.defaultTone || '自然得体';
  dom.scenarioToneSelect.value = settings.defaultTone || '自然得体';
  dom.providerSelect.value = settings.provider || 'mock';
  dom.modelNameInput.value = settings.modelName || 'deepseek-v4-flash';
  dom.apiKeyInput.value = settings.apiKey || '';
  dom.endpointInput.value = settings.endpoint || 'https://api.deepseek.com';
  dom.quickLanguageMeta.textContent = `默认目标语言：${settings.defaultTargetLanguage || '英文'}`;
  dom.quickResultTitle.textContent = targetExpressionTitle(settings.defaultTargetLanguage || '英文');
}

function validateSettingsPatch(patch) {
  if (patch.provider === 'mock') return '';
  if (!patch.modelName) return '请填写模型名称';
  if (!patch.apiKey) return '请填写 API Key';
  if (!patch.endpoint) return '请填写接口地址';
  try {
    new URL(patch.endpoint);
  } catch (_error) {
    return '接口地址格式不正确';
  }
  return '';
}

async function saveSettings() {
  const previousTargetLanguage = getDefaultTargetLanguage();
  const previousTone = getDefaultTone();
  const patch = {
    provider: dom.providerSelect.value,
    defaultTargetLanguage: dom.defaultTargetLanguage.value,
    defaultTone: dom.defaultTone.value,
    modelProvider: dom.providerSelect.value,
    modelName: dom.modelNameInput.value.trim() || 'deepseek-v4-flash',
    apiKey: dom.apiKeyInput.value.trim(),
    endpoint: dom.endpointInput.value.trim() || 'https://api.deepseek.com'
  };

  const error = validateSettingsPatch(patch);
  if (error) {
    showToast(error);
    return;
  }

  settings = await window.linguaFlow.updateSettings(patch);
  invalidateSessionsAfterSettingsChange({
    targetLanguageChanged: previousTargetLanguage !== getDefaultTargetLanguage(),
    toneChanged: previousTone !== getDefaultTone()
  });
  renderSettings();
  showToast('设置已保存');
}

function invalidateSessionsAfterSettingsChange({ targetLanguageChanged, toneChanged }) {
  if (targetLanguageChanged) {
    renderQuickEmpty('默认目标语言已变更，请重新生成译文。');
    renderSmartTranslateEmpty('默认目标语言已变更，请重新生成译文。');
    renderScenarioEmpty('默认目标语言已变更，请重新生成推荐话术。');
    return;
  }

  if (toneChanged) {
    renderScenarioEmpty('默认语气已变更，请重新生成推荐话术。');
  }
}

function hydrateQuickFromAssistant() {
  if (activeSmartTab === 'smartTranslate') {
    const inputText = normalizeText(dom.smartTranslateInput.value);
    if (inputText) dom.quickInput.value = inputText;

    if (isSessionValid(sessions.smartTranslate, inputText, {
      allowedModes: ['smart_translate', 'quick_translate']
    })) {
      renderQuickResult(sessions.smartTranslate.result, sessions.smartTranslate.record);
      return;
    }
  }

  if (!isSessionValid(sessions.quick, normalizeText(dom.quickInput.value), {
    allowedModes: ['quick_translate', 'smart_translate']
  })) {
    renderQuickEmpty('当前输入或目标语言已变化，请重新生成译文。');
  }
}

function hydrateAssistantFromQuick() {
  const inputText = normalizeText(dom.quickInput.value);
  if (inputText) dom.smartTranslateInput.value = inputText;

  if (isSessionValid(sessions.quick, inputText, {
    allowedModes: ['quick_translate', 'smart_translate']
  })) {
    renderSmartTranslateResult(sessions.quick.result, sessions.quick.record);
    return;
  }

  if (!isSessionValid(sessions.smartTranslate, normalizeText(dom.smartTranslateInput.value), {
    allowedModes: ['smart_translate', 'quick_translate']
  })) {
    renderSmartTranslateEmpty('当前输入或目标语言已变化，请重新生成译文。');
  }
}

function clearQuick() {
  dom.quickInput.value = '';
  renderQuickEmpty();
  dom.quickInput.focus();
}

function clearSmartTranslate() {
  dom.smartTranslateInput.value = '';
  renderSmartTranslateEmpty();
  dom.smartTranslateInput.focus();
}

function clearScenario() {
  dom.scenarioIdeaInput.value = '';
  dom.scenarioSceneSelect.value = '';
  dom.scenarioToneSelect.value = getDefaultTone();
  renderScenarioEmpty();
  dom.scenarioIdeaInput.focus();
}

function bindEvents() {
  dom.openAssistantButton.addEventListener('click', () => {
    hydrateAssistantFromQuick();
    showAssistantShell('generate', 'smartTranslate');
  });
  dom.quickOpenAssistantInline.addEventListener('click', () => {
    hydrateAssistantFromQuick();
    showAssistantShell('generate', 'smartTranslate');
  });
  dom.backToQuickButton.addEventListener('click', () => {
    hydrateQuickFromAssistant();
    showQuickShell();
  });

  dom.quickGenerateButton.addEventListener('click', () => generateQuick(false));
  dom.quickClearButton.addEventListener('click', clearQuick);
  dom.quickCopyButton.addEventListener('click', () => copySessionForeign('quick'));
  dom.quickStoreButton.addEventListener('click', () => toggleStore('quick'));

  dom.smartTranslateGenerateButton.addEventListener('click', generateSmartTranslate);
  dom.smartTranslateClearButton.addEventListener('click', clearSmartTranslate);
  dom.smartTranslateCopyButton.addEventListener('click', () => copySessionForeign('smartTranslate'));
  dom.smartTranslateStoreButton.addEventListener('click', () => toggleStore('smartTranslate'));
  dom.smartTranslateFavoriteButton.addEventListener('click', () => toggleFavorite('smartTranslate'));

  dom.scenarioGenerateButton.addEventListener('click', generateScenarioTalk);
  dom.scenarioClearButton.addEventListener('click', clearScenario);
  dom.scenarioCopyCnButton.addEventListener('click', copyScenarioChinese);
  dom.scenarioCopyForeignButton.addEventListener('click', () => copySessionForeign('scenario'));
  dom.scenarioStoreButton.addEventListener('click', () => toggleStore('scenario'));
  dom.scenarioFavoriteButton.addEventListener('click', () => toggleFavorite('scenario'));

  $$('.nav-item').forEach((button) => {
    button.addEventListener('click', () => switchMainSection(button.dataset.section));
  });
  $$('[data-smart-tab]').forEach((button) => {
    button.addEventListener('click', () => switchSmartTab(button.dataset.smartTab));
  });
  $$('[data-corpus-view]').forEach((button) => {
    button.addEventListener('click', () => switchCorpusView(button.dataset.corpusView));
  });

  dom.corpusSearchInput.addEventListener('input', renderCorpusListAtTop);
  dom.sourceFilter.addEventListener('change', renderCorpusListAtTop);
  dom.sceneFilter.addEventListener('change', renderCorpusListAtTop);
  dom.corpusList.addEventListener('click', handleCorpusClick);

  dom.toggleApiButton.addEventListener('click', () => {
    dom.apiFields.classList.toggle('hidden');
    dom.toggleApiButton.textContent = dom.apiFields.classList.contains('hidden') ? '展开 API 配置' : '收起 API 配置';
  });
  dom.saveSettingsButton.addEventListener('click', saveSettings);
  dom.confirmDeleteButton.addEventListener('click', confirmDeleteCorpus);
  dom.cancelDeleteButton.addEventListener('click', cancelDeleteCorpus);
  dom.confirmModal.addEventListener('click', (event) => {
    if (event.target === dom.confirmModal) cancelDeleteCorpus();
  });

  dom.quickInput.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generateQuick(false);
  });
  dom.quickInput.addEventListener('input', scheduleQuickWindowResize);
  dom.smartTranslateInput.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generateSmartTranslate();
  });
  dom.scenarioIdeaInput.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generateScenarioTalk();
  });
}

function bindIpcEvents() {
  window.linguaFlow.onShortcutPrefill((payload) => {
    showQuickShell();
    const text = normalizeText(payload && payload.text);
    dom.quickInput.value = text;
    scheduleQuickWindowResize();
    if (payload && payload.autoGenerate && text) {
      generateQuick(true);
      return;
    }
    renderQuickEmpty('未检测到选中文本，你可以直接在这里输入待翻译内容。');
  });

  window.linguaFlow.onAppOpen(() => {
    showQuickShell();
    renderQuickEmpty();
  });
}

async function init() {
  bindEvents();
  bindIpcEvents();
  settings = await window.linguaFlow.getSettings();
  renderSettings();
  renderQuickEmpty();
  renderSmartTranslateEmpty();
  renderScenarioEmpty();
  await loadCorpus(false);
  showQuickShell();
}

init().catch((error) => {
  showToast(error.message || 'LinguaFlow 启动失败');
});
