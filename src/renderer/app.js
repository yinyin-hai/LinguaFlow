const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const PLATFORM = (window.linguaFlow && window.linguaFlow.platform) || 'win32';
const IS_MAC = PLATFORM === 'darwin';
const SHORTCUT_COPY = IS_MAC ? 'Cmd+Shift+C' : 'Ctrl+Shift+C';
const SHORTCUT_SPEAK = IS_MAC ? 'Option+S' : 'Alt+S';

const dom = {
  quickShell: $('#quickShell'),
  assistantShell: $('#assistantShell'),
  toast: $('#toast'),
  openAssistantButton: $('#openAssistantButton'),
  quickOpenAssistantInline: $('#quickOpenAssistantInline'),
  backToQuickButton: $('#backToQuickButton'),
  quickInput: $('#quickInput'),
  quickAutoToggle: $('#quickAutoToggle'),
  quickDirectionHint: $('#quickDirectionHint'),
  quickTargetSelect: $('#quickTargetSelect'),
  quickGenerateButton: $('#quickGenerateButton'),
  quickClearButton: $('#quickClearButton'),
  quickResult: $('#quickResult'),
  quickResultTitle: $('#quickResultTitle'),
  quickResultStatus: $('#quickResultStatus'),
  quickLanguageMeta: $('#quickLanguageMeta'),
  quickAccentButton: $('#quickAccentButton'),
  quickSpeedButton: $('#quickSpeedButton'),
  quickSpeakButton: $('#quickSpeakButton'),
  quickLoading: $('#quickLoading'),
  quickResultBody: $('#quickResultBody'),
  quickCopyButton: $('#quickCopyButton'),
  quickReplaceButton: $('#quickReplaceButton'),
  quickStoreButton: $('#quickStoreButton'),
  smartTranslateInput: $('#smartTranslateInput'),
  smartAutoToggle: $('#smartAutoToggle'),
  smartDirectionHint: $('#smartDirectionHint'),
  smartTargetSelect: $('#smartTargetSelect'),
  smartTranslateGenerateButton: $('#smartTranslateGenerateButton'),
  smartTranslateClearButton: $('#smartTranslateClearButton'),
  smartAccentButton: $('#smartAccentButton'),
  smartSpeedButton: $('#smartSpeedButton'),
  smartTranslateOutputWrap: $('#smartTranslateOutputWrap'),
  smartTranslateOutput: $('#smartTranslateOutput'),
  smartTranslateSideActions: $('#smartTranslateSideActions'),
  smartTranslateSpeakButton: $('#smartTranslateSpeakButton'),
  smartTranslateStoreState: $('#smartTranslateStoreState'),
  smartTranslateCopyButton: $('#smartTranslateCopyButton'),
  smartTranslateFavoriteButton: $('#smartTranslateFavoriteButton'),
  smartTranslateStoreButton: $('#smartTranslateStoreButton'),
  scenarioIdeaInput: $('#scenarioIdeaInput'),
  scenarioSceneSelect: $('#scenarioSceneSelect'),
  scenarioToneSelect: $('#scenarioToneSelect'),
  scenarioGenerateButton: $('#scenarioGenerateButton'),
  scenarioClearButton: $('#scenarioClearButton'),
  scenarioAccentButton: $('#scenarioAccentButton'),
  scenarioSpeedButton: $('#scenarioSpeedButton'),
  scenarioOutput: $('#scenarioOutput'),
  scenarioStoreState: $('#scenarioStoreState'),
  scenarioSpeakCnButton: $('#scenarioSpeakCnButton'),
  scenarioCopyCnButton: $('#scenarioCopyCnButton'),
  scenarioSpeakForeignButton: $('#scenarioSpeakForeignButton'),
  scenarioCopyForeignButton: $('#scenarioCopyForeignButton'),
  scenarioFavoriteButton: $('#scenarioFavoriteButton'),
  scenarioStoreButton: $('#scenarioStoreButton'),
  corpusCount: $('#corpusCount'),
  corpusSearchInput: $('#corpusSearchInput'),
  sourceFilter: $('#sourceFilter'),
  corpusPlaylistButton: $('#corpusPlaylistButton'),
  sceneFilter: $('#sceneFilter'),
  corpusList: $('#corpusList'),
  defaultTargetLanguage: $('#defaultTargetLanguage'),
  defaultTone: $('#defaultTone'),
  autoBidirectionalSetting: $('#autoBidirectionalSetting'),
  englishAccentSelect: $('#englishAccentSelect'),
  speechRateSelect: $('#speechRateSelect'),
  speechEngineSelect: $('#speechEngineSelect'),
  speechVoiceSelect: $('#speechVoiceSelect'),
  voicePackQuickCard: $('#voicePackQuickCard'),
  voicePackTitle: $('#voicePackTitle'),
  voicePackBadge: $('#voicePackBadge'),
  voicePackDesc: $('#voicePackDesc'),
  voicePackProgressWrap: $('#voicePackProgressWrap'),
  voicePackProgressBar: $('#voicePackProgressBar'),
  voicePackProgressText: $('#voicePackProgressText'),
  installVoicePackButton: $('#installVoicePackButton'),
  cancelVoicePackButton: $('#cancelVoicePackButton'),
  voiceMissingNotice: $('#voiceMissingNotice'),
  voiceMissingNoticeText: $('#voiceMissingNoticeText'),
  switchOnlineTtsButton: $('#switchOnlineTtsButton'),
  voiceCoverageHint: $('#voiceCoverageHint'),
  testVoiceUsButton: $('#testVoiceUsButton'),
  testVoiceUkButton: $('#testVoiceUkButton'),
  testVoiceCnButton: $('#testVoiceCnButton'),
  toggleVoicePackButton: $('#toggleVoicePackButton'),
  voicePackFields: $('#voicePackFields'),
  voicePackStatusHint: $('#voicePackStatusHint'),
  openVoicePackFolderButton: $('#openVoicePackFolderButton'),
  ttsEndpointInput: $('#ttsEndpointInput'),
  ttsModelInput: $('#ttsModelInput'),
  ttsVoiceUsInput: $('#ttsVoiceUsInput'),
  ttsVoiceUkInput: $('#ttsVoiceUkInput'),
  ttsApiKeyInput: $('#ttsApiKeyInput'),
  preferOfflineCacheSetting: $('#preferOfflineCacheSetting'),
  tokenStatsHint: $('#tokenStatsHint'),
  openDictFolderButton: $('#openDictFolderButton'),
  clearCacheButton: $('#clearCacheButton'),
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

const SPEECH_LANG_MAP = {
  '中文': 'zh-CN',
  '英文': 'en-US',
  '英语': 'en-US',
  '韩文': 'ko-KR',
  '韩语': 'ko-KR',
  '日语': 'ja-JP',
  '日文': 'ja-JP',
  '法语': 'fr-FR',
  '法文': 'fr-FR',
  '德语': 'de-DE',
  '德文': 'de-DE'
};

const SPEAK_ICON_SVG = '<svg class="speak-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 6.2H5.2L8.6 3.3V12.7L5.2 9.8H2.5V6.2Z" fill="currentColor"/><path d="M10.7 5.7C11.6 6.5 11.6 9.5 10.7 10.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M12.6 4C14.1 5.6 14.1 10.4 12.6 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const STOP_ICON_SVG = '<svg class="speak-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.6" fill="currentColor"/></svg>';
const LOADING_SPEAK_HTML = '<span class="speak-spinner" aria-hidden="true"></span>';

let settings = null;
let toastTimer = null;
let activeMainSection = 'generate';
let activeSmartTab = 'smartTranslate';
let activeCorpusView = 'all';
let corpusItems = [];
let todayRecords = [];
let pendingDeleteCorpusId = '';
let quickResizeFrame = 0;
let speechTokenCounter = 0;
let currentUtterance = null;
let currentAudio = null;
let currentAudioUrl = '';
let nativeSpeechActive = false;
let cachedSpeechVoices = null;
let retranslateTimer = null;
let streamRequestSeq = 0;
let activeStreamRequests = {
  quick: '',
  smartTranslate: '',
  scenario: ''
};
let voicePackState = {
  readyForEnglish: false,
  hasBinary: false,
  hasUs: false,
  hasUk: false,
  installing: false
};
let systemEnglishVoiceStatus = {
  checked: false,
  hasUs: false,
  hasUk: false,
  locales: new Set(),
  prefixes: new Set()
};
const warnedMissingVoiceLangs = new Set();
let activeSpeech = {
  id: '',
  button: null,
  token: 0,
  timer: null
};
let playlistState = {
  active: false,
  token: 0,
  index: 0,
  total: 0,
  cardId: '',
  pauseTimer: null
};

const QUICK_LAYOUT = {
  inputMinHeight: 38,
  inputMaxHeight: 96,
  resultMinHeight: 50,
  resultMaxHeight: 270,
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

function showToast(message, duration) {
  dom.toast.textContent = message;
  dom.toast.classList.add('show');
  clearTimeout(toastTimer);
  const ms = duration || (String(message || '').length > 20 ? 3200 : 1800);
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), ms);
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

function isAutoBidirectional() {
  return !settings || settings.autoBidirectional !== false;
}

function getManualTargetLanguage() {
  return settings && settings.manualTargetLanguage ? settings.manualTargetLanguage : '中文';
}

function getSpeechRate() {
  const rate = Number(settings && settings.speechRate);
  return [0.75, 1, 1.25].includes(rate) ? rate : 1;
}

function getEnglishAccent() {
  return settings && settings.englishAccent === 'en-GB' ? 'en-GB' : 'en-US';
}

function getSpeechEngine() {
  return settings && ['system', 'piper', 'openai-tts'].includes(settings.speechEngine)
    ? settings.speechEngine
    : 'piper';
}

function isPreferOfflineCache() {
  return !settings || settings.preferOfflineCache !== false;
}

function getSpeechVoiceName() {
  return (settings && settings.speechVoice) ? String(settings.speechVoice) : '';
}

function resolveSpeechLocale(language, localeOverride) {
  if (localeOverride) return localeOverride;
  if (language === '英文' || language === '英语') {
    return getEnglishAccent();
  }
  return SPEECH_LANG_MAP[language] || getEnglishAccent();
}

function formatRateLabel(rate, compact = false) {
  if (rate <= 0.8) return compact ? '0.75x' : '0.75x 慢速';
  if (rate >= 1.2) return '1.25x';
  return '1.0x';
}

function renderSpeechControls() {
  const rate = getSpeechRate();
  const isSlow = rate <= 0.8;
  const accent = getEnglishAccent();
  const isUk = accent === 'en-GB';
  const accentLabel = isUk ? '英音' : '美音';
  const quickLabel = formatRateLabel(rate, true);
  const fullLabel = formatRateLabel(rate, false);

  [dom.quickAccentButton, dom.smartAccentButton, dom.scenarioAccentButton].forEach((btn) => {
    if (!btn) return;
    btn.textContent = accentLabel;
    btn.classList.toggle('is-slow', isUk);
  });

  if (dom.quickSpeedButton) {
    dom.quickSpeedButton.textContent = quickLabel;
    dom.quickSpeedButton.classList.toggle('is-slow', isSlow);
  }
  if (dom.smartSpeedButton) {
    dom.smartSpeedButton.textContent = fullLabel;
    dom.smartSpeedButton.classList.toggle('is-slow', isSlow);
  }
  if (dom.scenarioSpeedButton) {
    dom.scenarioSpeedButton.textContent = fullLabel;
    dom.scenarioSpeedButton.classList.toggle('is-slow', isSlow);
  }
  if (dom.englishAccentSelect) {
    dom.englishAccentSelect.value = accent;
  }
  if (dom.speechRateSelect) {
    dom.speechRateSelect.value = String(rate);
  }
  if (dom.speechEngineSelect) {
    dom.speechEngineSelect.value = getSpeechEngine();
  }
  if (dom.speechVoiceSelect) {
    dom.speechVoiceSelect.value = getSpeechVoiceName();
  }
}

async function toggleEnglishAccent() {
  const next = getEnglishAccent() === 'en-GB' ? 'en-US' : 'en-GB';
  settings = await window.linguaFlow.updateSettings({ englishAccent: next });
  renderSpeechControls();
  showToast(`英语口音：${next === 'en-GB' ? '英式英语 (en-GB)' : '美式英语 (en-US)'}`);
  triggerBackgroundPrewarm({ locale: next });
}

async function cycleSpeechRate() {
  const current = getSpeechRate();
  const next = current === 1 ? 0.75 : (current === 0.75 ? 1.25 : 1);
  settings = await window.linguaFlow.updateSettings({ speechRate: next });
  renderSpeechControls();
  showToast(`朗读语速：${next === 0.75 ? '0.75x 慢速跟读' : `${next}x`}`);
}

function renderVoicePackCard(status) {
  if (status) {
    voicePackState = {
      ...voicePackState,
      ...status
    };
  }

  const ready = Boolean(voicePackState.readyForEnglish);
  const installing = Boolean(voicePackState.installing);
  const usingPiper = getSpeechEngine() === 'piper';

  if (dom.voicePackBadge) {
    dom.voicePackBadge.classList.remove('is-ready', 'is-loading');
    if (installing) {
      dom.voicePackBadge.textContent = '下载安装中';
      dom.voicePackBadge.classList.add('is-loading');
    } else if (ready) {
      dom.voicePackBadge.textContent = usingPiper ? '已就绪 · 使用中' : '已安装';
      dom.voicePackBadge.classList.add('is-ready');
    } else {
      dom.voicePackBadge.textContent = '未安装';
    }
  }

  if (dom.voicePackDesc) {
    if (ready) {
      dom.voicePackDesc.textContent = '美式 (Lessac) 与英式 (Cori) 独立神经语音已就绪，免配系统语音（兼容 Win / macOS / Linux），离线即享纯正美/英发音。';
    } else {
      dom.voicePackDesc.textContent = '一键下载适配当前系统的开源 Piper 引擎 + 美式 (Lessac) 与英式 (Cori) 离线神经语音，装完自动切换，发音标准且完全离线。';
    }
  }

  if (dom.installVoicePackButton) {
    dom.installVoicePackButton.disabled = installing;
    if (installing) {
      dom.installVoicePackButton.textContent = '正在下载安装...';
    } else if (ready && !usingPiper) {
      dom.installVoicePackButton.textContent = '立即切换使用独立语音包';
    } else if (ready) {
      dom.installVoicePackButton.textContent = '已启用独立美/英语音包';
    } else {
      dom.installVoicePackButton.textContent = '一键下载美/英语音包';
    }
  }

  setVisible(dom.cancelVoicePackButton, installing);
  if (!installing) {
    setVisible(dom.voicePackProgressWrap, false);
  }
  renderVoiceMissingNotice();
}

function hasStandaloneVoicePack(locale) {
  return Boolean(
    voicePackState.hasBinary
    && Array.isArray(voicePackState.installedLocales)
    && voicePackState.installedLocales.includes(locale)
  );
}

function hasSystemLocalVoice(locale) {
  if (!systemEnglishVoiceStatus.checked) return true;
  const normalized = String(locale || '').toLowerCase().replace(/_/g, '-');
  const prefix = normalized.split('-')[0];
  if (normalized === 'en-us' || normalized === 'en-gb') {
    return systemEnglishVoiceStatus.locales.has(normalized);
  }
  return systemEnglishVoiceStatus.locales.has(normalized) || systemEnglishVoiceStatus.prefixes.has(prefix);
}

function hasAnyLocalVoice(locale) {
  return hasStandaloneVoicePack(locale) || hasSystemLocalVoice(locale);
}

function localeDisplayName(locale, fallbackLabel) {
  const normalized = String(locale || '').toLowerCase();
  if (normalized === 'en-us') return '美式英语';
  if (normalized === 'en-gb') return '英式英语';
  if (normalized.startsWith('zh')) return '中文';
  if (normalized.startsWith('ja')) return '日语';
  if (normalized.startsWith('ko')) return '韩文';
  if (normalized.startsWith('fr')) return '法语';
  if (normalized.startsWith('de')) return '德语';
  return fallbackLabel || locale;
}

function renderVoiceMissingNotice() {
  if (!dom.voiceMissingNotice || !dom.voiceMissingNoticeText) return;
  const selectedEngine = dom.speechEngineSelect ? dom.speechEngineSelect.value : getSpeechEngine();
  if (selectedEngine === 'openai-tts' || !systemEnglishVoiceStatus.checked) {
    setVisible(dom.voiceMissingNotice, false);
    return;
  }

  const selectedLang = dom.defaultTargetLanguage ? dom.defaultTargetLanguage.value : getDefaultTargetLanguage();
  const selectedAccent = dom.englishAccentSelect ? dom.englishAccentSelect.value : getEnglishAccent();
  const targetLocale = selectedLang === '英文'
    ? selectedAccent
    : (SPEECH_LANG_MAP[selectedLang] || selectedAccent);

  const hasPack = hasStandaloneVoicePack(targetLocale);
  const hasSys = hasSystemLocalVoice(targetLocale);
  const effectiveAvailable = selectedEngine === 'piper' ? (hasPack || hasSys) : hasSys;

  if (effectiveAvailable) {
    setVisible(dom.voiceMissingNotice, false);
    return;
  }

  const label = localeDisplayName(targetLocale, selectedLang);
  if (targetLocale === 'en-US' || targetLocale === 'en-GB') {
    dom.voiceMissingNoticeText.textContent = `提醒：当前所选「${label}」暂无对应的独立离线语音包或系统本地语音；可点击上方「一键下载美/英语音包」，或切换语音引擎为「在线神经语音」。`;
  } else {
    dom.voiceMissingNoticeText.textContent = `提醒：当前所选「${label}」暂无对应的独立离线语音包或系统本地语音；建议切换语音引擎为「在线神经语音 (OpenAI TTS)」以获得标准发音。`;
  }
  setVisible(dom.voiceMissingNotice, true);
}

function switchToOnlineNeuralTtsUi() {
  showAssistantShell('settings');
  if (dom.speechEngineSelect) {
    dom.speechEngineSelect.value = 'openai-tts';
  }
  if (dom.voicePackFields) {
    dom.voicePackFields.classList.remove('hidden');
  }
  if (dom.toggleVoicePackButton) {
    dom.toggleVoicePackButton.textContent = '收起独立语音包配置';
  }
  renderVoiceMissingNotice();
  if (dom.ttsEndpointInput) {
    dom.ttsEndpointInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => dom.ttsEndpointInput.focus(), 160);
  }
  showToast('已切换为在线神经语音，请填写 TTS 接口与 API Key 后点击保存设置', 3800);
}

async function startOneClickVoicePackInstall() {
  if (voicePackState.installing) return;

  if (voicePackState.readyForEnglish && getSpeechEngine() !== 'piper') {
    settings = await window.linguaFlow.updateSettings({ speechEngine: 'piper' });
    renderSettings();
    showToast('已切换为独立美/英神经语音包');
    return;
  }

  if (voicePackState.readyForEnglish && getSpeechEngine() === 'piper') {
    showToast('独立美/英神经语音包已在运行中，可点击下方试听美音/英音');
    return;
  }

  if (!window.linguaFlow || typeof window.linguaFlow.installVoicePacks !== 'function') {
    showToast('当前环境不支持一键安装语音包');
    return;
  }

  voicePackState.installing = true;
  renderVoicePackCard();
  setVisible(dom.voicePackProgressWrap, true);
  if (dom.voicePackProgressBar) dom.voicePackProgressBar.style.width = '4%';
  if (dom.voicePackProgressText) dom.voicePackProgressText.textContent = '正在连接下载源，准备获取美/英神经语音包...';

  try {
    const outcome = await window.linguaFlow.installVoicePacks();
    voicePackState.installing = false;
    if (outcome && outcome.ok) {
      if (outcome.settings) settings = outcome.settings;
      renderVoicePackCard(outcome.status || { readyForEnglish: true, installing: false });
      renderSettings();
      showToast('美式与英式独立神经语音包安装完成，已自动启用！', 3400);
    } else if (outcome && outcome.canceled) {
      renderVoicePackCard({ installing: false });
      showToast('已取消语音包下载');
    } else {
      renderVoicePackCard({ installing: false });
      showToast((outcome && outcome.message) || '语音包下载失败，请检查网络后重试', 3600);
    }
  } catch (error) {
    voicePackState.installing = false;
    renderVoicePackCard({ installing: false });
    showToast((error && error.message) || '语音包安装失败，请稍后重试', 3600);
  }
}

function handleVoicePackProgress(info) {
  if (!info) return;
  if (info.stage === 'downloading' || info.stage === 'extracting') {
    voicePackState.installing = true;
    setVisible(dom.voicePackProgressWrap, true);
    const pct = Math.max(2, Math.min(100, Number(info.percent) || 0));
    if (dom.voicePackProgressBar) dom.voicePackProgressBar.style.width = `${pct}%`;
    if (dom.voicePackProgressText) dom.voicePackProgressText.textContent = info.label || `下载中 ${pct}%`;
    if (dom.voicePackBadge) {
      dom.voicePackBadge.textContent = `安装中 ${pct}%`;
      dom.voicePackBadge.classList.remove('is-ready');
      dom.voicePackBadge.classList.add('is-loading');
    }
    setVisible(dom.cancelVoicePackButton, true);
  }
}

async function refreshTokenAndVoicePackStats() {
  if (window.linguaFlow && typeof window.linguaFlow.getTokenStats === 'function' && dom.tokenStatsHint) {
    try {
      const stats = await window.linguaFlow.getTokenStats();
      const dictHits = Number(stats.localDictHits) || 0;
      const cacheHits = Number(stats.cacheHits) || 0;
      const skipHits = Number(stats.directSkipHits) || 0;
      const aiCalls = Number(stats.aiCalls) || 0;
      const saved = dictHits + cacheHits + skipHits;
      const total = saved + aiCalls;
      const ratio = total > 0 ? Math.round((saved / total) * 100) : 0;
      const dictCount = (stats.dictionary && stats.dictionary.totalCount) || 0;
      dom.tokenStatsHint.textContent = `已省 ${saved} 次 AI（词典 ${dictHits} · 缓存 ${cacheHits}）｜AI ${aiCalls} 次${total ? `（省 ${ratio}%）` : ''}｜词库 ${dictCount} 词`;
    } catch (_error) {
      dom.tokenStatsHint.textContent = '本地词典与缓存已启用。';
    }
  }

  if (window.linguaFlow && typeof window.linguaFlow.getVoicePackStatus === 'function') {
    try {
      const vp = await window.linguaFlow.getVoicePackStatus();
      renderVoicePackCard(vp);
      if (dom.voicePackStatusHint) {
        if (vp && vp.hasBinary && vp.installedLocales && vp.installedLocales.length) {
          dom.voicePackStatusHint.textContent = `已检测到独立离线语音包：${vp.installedLocales.join('、')}`;
        } else {
          dom.voicePackStatusHint.textContent = '未检测到独立离线包（可点上方一键下载，或手动放入 voice-packs 目录）';
        }
      }
    } catch (_error) {
      if (dom.voicePackStatusHint) {
        dom.voicePackStatusHint.textContent = '可将 Piper 离线模型放入 voice-packs 目录。';
      }
    }
  }
}

async function populateVoiceSettings() {
  if (!dom.speechVoiceSelect || !dom.voiceCoverageHint) return;
  const voices = await loadSpeechVoices();
  const savedVoice = getSpeechVoiceName();

  dom.speechVoiceSelect.innerHTML = '<option value="">按语种/口音自动匹配</option>';
  voices.forEach((voice) => {
    const option = document.createElement('option');
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    dom.speechVoiceSelect.appendChild(option);
  });

  const hasSaved = voices.some((voice) => voice.name === savedVoice);
  dom.speechVoiceSelect.value = hasSaved ? savedVoice : '';

  if (!voices.length) {
    dom.voiceCoverageHint.textContent = '未检测到浏览器语音，朗读时将自动回退系统本地语音。';
    return;
  }

  const normalizeLang = (voice) => String(voice.lang || '').toLowerCase().replace(/_/g, '-');
  const localeSet = new Set();
  const prefixSet = new Set();
  voices.forEach((v) => {
    const lang = normalizeLang(v);
    if (!lang) return;
    localeSet.add(lang);
    prefixSet.add(lang.split('-')[0]);
  });
  const hasLocale = (exact, prefix) => (exact ? localeSet.has(exact) : prefixSet.has(prefix));

  const available = [];
  if (hasLocale('', 'zh')) available.push('中文');
  if (hasLocale('en-us', '')) available.push('美式英语');
  if (hasLocale('en-gb', '')) available.push('英式英语');
  if (!hasLocale('en-us', '') && !hasLocale('en-gb', '') && hasLocale('', 'en')) available.push('英文');
  if (hasLocale('', 'ja')) available.push('日语');
  if (hasLocale('', 'ko')) available.push('韩文');
  if (hasLocale('', 'fr')) available.push('法语');
  if (hasLocale('', 'de')) available.push('德语');

  const hasUs = hasLocale('en-us', '');
  const hasUk = hasLocale('en-gb', '');
  systemEnglishVoiceStatus = { checked: true, hasUs, hasUk, locales: localeSet, prefixes: prefixSet };
  let accentTip = '';
  if (voicePackState.readyForEnglish && getSpeechEngine() === 'piper') {
    accentTip = '（英文已由独立美/英神经语音包接管）';
  } else if (!hasUs && !hasUk) {
    accentTip = '（未装美音与英音包，点上方一键安装即可拥有纯正美/英发音）';
  } else if (hasUs && !hasUk) {
    accentTip = '（系统未装英音包，可点上方一键安装独立美/英神经语音包）';
  } else if (!hasUs && hasUk) {
    accentTip = '（系统未装美音包，可点上方一键安装独立美/英神经语音包）';
  } else {
    accentTip = '（美/英双口音均已就绪）';
  }
  dom.voiceCoverageHint.textContent = available.length
    ? `系统已装：${available.join('、')}${accentTip}`
    : `已检测到 ${voices.length} 个系统音色`;
  renderVoiceMissingNotice();
}

function detectInputLanguage(text) {
  const value = normalizeText(text);
  if (!value) return '未知';
  if (/[ぁ-んァ-ン]/.test(value)) return '日语';
  if (/[가-힣]/.test(value)) return '韩文';

  const chineseMatches = value.match(/[\u4e00-\u9fff]/g) || [];
  const latinMatches = value.match(/[a-zA-Z\u00C0-\u024F]/g) || [];

  if (chineseMatches.length > 0 && latinMatches.length === 0) return '中文';
  if (chineseMatches.length > 0 && latinMatches.length > 0) {
    if (chineseMatches.length * 3 >= latinMatches.length) return '中文';
  }

  if (/[äöüßÄÖÜ]/.test(value)) return '德语';
  if (/[éèêëàâùûçîïôœæÉÈÊËÀÂÙÛÇÎÏÔŒÆ]/.test(value)) return '法语';
  if (latinMatches.length > 0) return '英文';
  if (chineseMatches.length > 0) return '中文';
  return '未知';
}

function getEffectiveTargetLanguage(inputText) {
  if (!isAutoBidirectional()) {
    return getManualTargetLanguage();
  }
  const detected = detectInputLanguage(inputText);
  if (detected === '中文' || detected === '未知') {
    return getDefaultTargetLanguage();
  }
  return '中文';
}

function formatAutoDirectionLabel(inputText) {
  const defaultForeign = getDefaultTargetLanguage();
  const detected = detectInputLanguage(inputText);
  if (detected === '未知') return `中 ⇄ ${defaultForeign}`;
  if (detected === '中文') return `中文 → ${defaultForeign}`;
  return `${detected} → 中文`;
}

function updateDirectionHints() {
  const auto = isAutoBidirectional();
  const quickText = normalizeText(dom.quickInput.value);
  const smartText = normalizeText(dom.smartTranslateInput.value);

  if (auto) {
    dom.quickDirectionHint.textContent = formatAutoDirectionLabel(quickText);
    dom.smartDirectionHint.textContent = formatAutoDirectionLabel(smartText);
  }

  if (!sessions.quick.result) {
    const previewTarget = getEffectiveTargetLanguage(quickText);
    dom.quickLanguageMeta.textContent = auto
      ? `自动互译：${formatAutoDirectionLabel(quickText)}`
      : `手动目标语言：${previewTarget}`;
    dom.quickResultTitle.textContent = (auto && !quickText)
      ? '推荐译文（自动互译）'
      : targetExpressionTitle(previewTarget);
  }
}

function renderTranslateModeControls() {
  const auto = isAutoBidirectional();
  const manualTarget = getManualTargetLanguage();

  dom.quickAutoToggle.checked = auto;
  dom.smartAutoToggle.checked = auto;
  if (dom.autoBidirectionalSetting) dom.autoBidirectionalSetting.checked = auto;

  dom.quickTargetSelect.value = manualTarget;
  dom.smartTargetSelect.value = manualTarget;

  setVisible(dom.quickDirectionHint, auto);
  setVisible(dom.quickTargetSelect, !auto);
  setVisible(dom.smartDirectionHint, auto);
  setVisible(dom.smartTargetSelect, !auto);

  updateDirectionHints();
}

function scheduleAutoRetranslate(sourceContext) {
  clearTimeout(retranslateTimer);
  if (!sourceContext) return;

  if (sourceContext === 'quick' && !dom.quickShell.classList.contains('hidden')) {
    const text = normalizeText(dom.quickInput.value);
    const nextTarget = getEffectiveTargetLanguage(text);
    if (text && (!sessions.quick.result || sessions.quick.result.targetLanguage !== nextTarget)) {
      retranslateTimer = setTimeout(() => generateQuick(false), 140);
    }
    return;
  }

  if (
    sourceContext === 'smartTranslate'
    && !dom.assistantShell.classList.contains('hidden')
    && activeMainSection === 'generate'
    && activeSmartTab === 'smartTranslate'
  ) {
    const text = normalizeText(dom.smartTranslateInput.value);
    const nextTarget = getEffectiveTargetLanguage(text);
    if (text && (!sessions.smartTranslate.result || sessions.smartTranslate.result.targetLanguage !== nextTarget)) {
      retranslateTimer = setTimeout(() => generateSmartTranslate(), 140);
    }
  }
}

async function setAutoBidirectionalMode(enabled, options = {}) {
  const nextAuto = Boolean(enabled);
  const patch = { autoBidirectional: nextAuto };
  if (!nextAuto && options.preferredManualTarget) {
    patch.manualTargetLanguage = options.preferredManualTarget;
  }
  settings = await window.linguaFlow.updateSettings(patch);
  renderTranslateModeControls();
  if (options.focusSelect) options.focusSelect.focus();
  if (!options.silent) {
    showToast(nextAuto ? '已开启自动互译' : `已切换为手动指定（译为${getManualTargetLanguage()}）`);
  }
  if (!options.skipAutoRetranslate) {
    scheduleAutoRetranslate(options.sourceContext);
  }
}

async function setManualTargetLanguage(targetLanguage, options = {}) {
  settings = await window.linguaFlow.updateSettings({
    autoBidirectional: false,
    manualTargetLanguage: targetLanguage
  });
  renderTranslateModeControls();
  if (!options.silent) {
    showToast(`已切换目标语言：${getManualTargetLanguage()}`);
  }
  if (!options.skipAutoRetranslate) {
    scheduleAutoRetranslate(options.sourceContext);
  }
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
  const allowedModes = options.allowedModes || [];
  const sessionMode = getSessionMode(session);
  const targetLanguage = options.targetLanguage
    || (sessionMode === 'scenario_talk' ? getDefaultTargetLanguage() : getEffectiveTargetLanguage(currentInputText));
  const sessionTargetLanguage = session.targetLanguage || session.result.targetLanguage || session.record.targetLanguage;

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
  dom.quickResult.style.height = `${QUICK_LAYOUT.resultMinHeight}px`;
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
  stopActiveSpeech();
  dom.quickShell.classList.remove('hidden');
  dom.assistantShell.classList.add('hidden');
  Promise.resolve(window.linguaFlow.setWindowMode('quick')).finally(scheduleQuickWindowResize);
  setTimeout(scheduleQuickWindowResize, 120);
  setTimeout(() => dom.quickInput.focus(), 80);
}

function showAssistantShell(section = 'generate', smartTab = 'smartTranslate') {
  stopActiveSpeech();
  dom.quickShell.classList.add('hidden');
  dom.assistantShell.classList.remove('hidden');
  window.linguaFlow.setWindowMode('assistant');
  switchMainSection(section);
  if (section === 'generate') switchSmartTab(smartTab);
}

function switchMainSection(section) {
  stopActiveSpeech();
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
  stopActiveSpeech();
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

function isWordCardResult(result) {
  return Boolean(
    result
    && result.entryType === 'word'
    && (result.phonetic || (Array.isArray(result.definitions) && result.definitions.length) || result.example)
  );
}

function buildTranslationResultMarkup(result, slot) {
  const targetLang = result.targetLanguage || getDefaultTargetLanguage();
  const translated = result.translatedForeign || result.outputText || '';
  const overrideTarget = targetLang !== '中文' ? '中文' : getDefaultTargetLanguage();
  const isWord = isWordCardResult(result);
  const isEnglishSource = result.detectedLanguage === '英文' || detectInputLanguage(result.inputText) === '英文';
  const usPhonetic = result.phoneticUs || result.phonetic || '';
  const ukPhonetic = result.phoneticUk || result.phonetic || usPhonetic;

  const pronunciationControls = isEnglishSource
    ? `
      <div class="word-accent-row">
        <button class="word-source-speak" type="button" data-result-action="speak-source-us" title="朗读美式发音 (en-US)">
          ${SPEAK_ICON_SVG}
          <span>美${usPhonetic ? ` ${escapeHtml(usPhonetic)}` : ''}</span>
        </button>
        <button class="word-source-speak" type="button" data-result-action="speak-source-uk" title="朗读英式发音 (en-GB)">
          ${SPEAK_ICON_SVG}
          <span>英${ukPhonetic ? ` ${escapeHtml(ukPhonetic)}` : ''}</span>
        </button>
      </div>
    `
    : (result.inputText ? `
      <div class="word-accent-row">
        ${usPhonetic ? `<span class="word-phonetic">${escapeHtml(usPhonetic)}</span>` : ''}
        <button class="word-source-speak" type="button" data-result-action="speak-source" title="朗读原词">
          ${SPEAK_ICON_SVG}
          <span>${escapeHtml(result.inputText)}</span>
        </button>
      </div>
    ` : '');

  const mainBody = isWord
    ? `
      <div class="word-card">
        <div class="word-card-head">
          <span class="language-badge">${escapeHtml(targetLang)}</span>
          <span class="word-core-meaning">${escapeHtml(translated)}</span>
        </div>
        ${pronunciationControls}
        ${Array.isArray(result.definitions) && result.definitions.length ? `
          <div class="word-defs">
            ${result.definitions.map((item) => `
              <div class="word-def-row">
                <span class="word-pos">${escapeHtml(item.pos || '释义')}</span>
                <span>${escapeHtml(item.meaning)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${result.example && (result.example.source || result.example.target) ? `
          <div class="word-example">
            <div class="word-example-top">
              <span class="word-example-source">${escapeHtml(result.example.source)}</span>
              ${result.example.source ? `<button class="corpus-speak-btn" type="button" data-result-action="speak-example" title="朗读例句" aria-label="朗读例句">${SPEAK_ICON_SVG}</button>` : ''}
            </div>
            ${result.example.target ? `<span class="word-example-target">${escapeHtml(result.example.target)}</span>` : ''}
          </div>
        ` : ''}
      </div>
    `
    : `
      <div class="translation-block">
        <span class="language-badge">${escapeHtml(targetLang)}</span>
        <p>${escapeHtml(translated)}</p>
      </div>
    `;

  let sourceBadge = '';
  let refreshButton = '';
  if (result.tokenSource === 'local_dict') {
    sourceBadge = '<span class="zero-token-chip" title="直接命中本地词典，未消耗 AI Token">本地词典 · 0 Token</span>';
    refreshButton = '<button class="micro-action-btn" type="button" data-result-action="force-ai" title="跳过本地词典，调用 AI 生成语境译文">AI 精译</button>';
  } else if (result.tokenSource === 'local_cache') {
    sourceBadge = '<span class="zero-token-chip is-cache" title="复用历史翻译缓存，未消耗 AI Token">本地缓存 · 0 Token</span>';
    refreshButton = '<button class="micro-action-btn" type="button" data-result-action="force-ai" title="跳过缓存，重新请求 AI 生成新表达">AI 重译</button>';
  } else if (result.tokenSource === 'direct_skip') {
    sourceBadge = '<span class="zero-token-chip" title="纯数字/网址/符号无需翻译，未消耗 AI Token">免翻译 · 0 Token</span>';
  }

  const engine = getSpeechEngine();
  const targetLocale = resolveSpeechLocale(targetLang);
  const needsVoicePackCta = Boolean(
    (isEnglishSource || targetLang === '英文')
    && engine !== 'openai-tts'
    && !voicePackState.readyForEnglish
    && systemEnglishVoiceStatus.checked
    && (!systemEnglishVoiceStatus.hasUs || !systemEnglishVoiceStatus.hasUk)
  );
  const needsOnlineTtsCta = Boolean(
    !needsVoicePackCta
    && engine !== 'openai-tts'
    && targetLang !== '中文'
    && targetLang !== '英文'
    && systemEnglishVoiceStatus.checked
    && !hasAnyLocalVoice(targetLocale)
  );
  let voicePackCta = '';
  if (needsVoicePackCta) {
    voicePackCta = '<button class="micro-action-btn is-accent-cta" type="button" data-result-action="install-voice-packs" title="免配系统语音，一键安装标准美式与英式离线神经语音包">装美/英语音包</button>';
  } else if (needsOnlineTtsCta) {
    voicePackCta = `<button class="micro-action-btn is-warning-cta" type="button" data-result-action="switch-online-tts" title="当前${escapeHtml(targetLang)}缺少离线和系统语音，点击切换为在线神经语音">切在线语音</button>`;
  }

  const fallbackBadge = result.isFallback
    ? `<span class="fallback-chip" title="${escapeHtml(result.fallbackReason || 'AI 接口暂时不可用，当前显示本地示例')}">本地示例 · API异常</span>`
    : '';

  return `
    <div class="result-stack">
      ${mainBody}
      <div class="result-micro-bar">
        <button class="micro-action-btn" type="button" data-result-action="override-target" data-target="${escapeHtml(overrideTarget)}" title="切换为${escapeHtml(overrideTarget)}并重译">改译${escapeHtml(overrideTarget)}</button>
        <button class="micro-action-btn" type="button" data-result-action="reverse-translate" title="将译文反译校验是否准确">⇄ 反译</button>
        ${slot === 'smartTranslate' ? '<button class="micro-action-btn" type="button" data-result-action="to-scenario" title="带入场景话术润色更得体的职场表达">润色为话术</button>' : ''}
        ${refreshButton}
        ${voicePackCta}
        ${sourceBadge}
        ${fallbackBadge}
      </div>
    </div>
  `;
}

function renderQuickEmpty(message = '译文会在这里秒级呈现。') {
  if (activeSpeech.id === 'quick' || activeSpeech.id.startsWith('quick-')) stopActiveSpeech();
  sessions.quick = emptySession();
  dom.quickResult.classList.add('is-empty');
  dom.quickLoading.classList.add('hidden');
  dom.quickResultStatus.textContent = '未生成';
  dom.quickResultBody.innerHTML = `<p class="empty-text">${escapeHtml(message)}</p>`;
  dom.quickSpeakButton.disabled = true;
  setVisible(dom.quickAccentButton, false);
  setVisible(dom.quickSpeedButton, false);
  setVisible(dom.quickSpeakButton, false);
  dom.quickCopyButton.disabled = true;
  dom.quickReplaceButton.disabled = true;
  dom.quickStoreButton.disabled = true;
  dom.quickStoreButton.textContent = '未存入';
  dom.quickStoreButton.classList.remove('is-selected');
  updateDirectionHints();
  scheduleQuickWindowResize();
}

function renderQuickLoading() {
  if (activeSpeech.id === 'quick' || activeSpeech.id.startsWith('quick-')) stopActiveSpeech();
  sessions.quick = emptySession();
  dom.quickResult.classList.remove('is-empty');
  dom.quickResultStatus.textContent = '生成中';
  dom.quickLoading.classList.remove('hidden');
  dom.quickResultBody.innerHTML = '';
  dom.quickSpeakButton.disabled = true;
  setVisible(dom.quickAccentButton, false);
  setVisible(dom.quickSpeedButton, false);
  setVisible(dom.quickSpeakButton, false);
  dom.quickCopyButton.disabled = true;
  dom.quickReplaceButton.disabled = true;
  dom.quickStoreButton.disabled = true;
  dom.quickStoreButton.textContent = '未存入';
  dom.quickStoreButton.classList.remove('is-selected');
  scheduleQuickWindowResize();
}

function renderQuickStreaming(chunk) {
  dom.quickResult.classList.remove('is-empty');
  dom.quickLoading.classList.add('hidden');
  dom.quickResultStatus.textContent = '流式生成中';
  const targetLang = chunk.targetLanguage || getDefaultTargetLanguage();
  dom.quickResultTitle.textContent = targetExpressionTitle(targetLang);
  dom.quickResultBody.innerHTML = `
    <div class="translation-block">
      <span class="language-badge">${escapeHtml(targetLang)}</span>
      <p>${escapeHtml(chunk.partialTranslated)}<span class="streaming-caret"></span></p>
    </div>
  `;
  scheduleQuickWindowResize();
}

function renderQuickResult(result, record) {
  sessions.quick = buildSession(result, record, result.inputText || dom.quickInput.value, 'quick_translate');
  dom.quickResult.classList.remove('is-empty');
  dom.quickLoading.classList.add('hidden');
  dom.quickResultStatus.textContent = '已生成';
  dom.quickLanguageMeta.textContent = `目标语言：${result.targetLanguage || getDefaultTargetLanguage()}`;
  dom.quickResultTitle.textContent = targetExpressionTitle(result.targetLanguage || getDefaultTargetLanguage());
  dom.quickResultBody.innerHTML = buildTranslationResultMarkup(result, 'quick');
  dom.quickSpeakButton.disabled = false;
  setVisible(dom.quickAccentButton, true);
  setVisible(dom.quickSpeedButton, true);
  setVisible(dom.quickSpeakButton, true);
  dom.quickCopyButton.disabled = false;
  dom.quickReplaceButton.disabled = false;
  renderRecordState(record, dom.quickStoreButton, null, null);
  scheduleQuickWindowResize();
  prewarmResultSpeech(result);
}

function renderSmartTranslateEmpty(message = '生成结果会显示为单条目标语言译文。') {
  if (activeSpeech.id === 'smartTranslate' || activeSpeech.id.startsWith('smart-')) stopActiveSpeech();
  sessions.smartTranslate = emptySession();
  dom.smartTranslateOutputWrap.classList.remove('is-word-mode');
  dom.smartTranslateOutput.classList.add('empty-zone');
  dom.smartTranslateOutput.classList.remove('has-copy-action', 'is-word-card');
  dom.smartTranslateOutput.innerHTML = escapeHtml(message);
  dom.smartTranslateSpeakButton.disabled = true;
  dom.smartTranslateCopyButton.disabled = true;
  setVisible(dom.smartTranslateSideActions, false);
  setVisible(dom.smartTranslateCopyButton, false);
  renderRecordState(null, dom.smartTranslateStoreButton, dom.smartTranslateFavoriteButton, dom.smartTranslateStoreState);
}

function renderSmartTranslateLoading() {
  if (activeSpeech.id === 'smartTranslate' || activeSpeech.id.startsWith('smart-')) stopActiveSpeech();
  sessions.smartTranslate = emptySession();
  dom.smartTranslateOutputWrap.classList.remove('is-word-mode');
  dom.smartTranslateOutput.classList.remove('empty-zone', 'has-copy-action', 'is-word-card');
  dom.smartTranslateOutput.innerHTML = loadingMarkup('正在生成译文...');
  renderRecordState(null, dom.smartTranslateStoreButton, dom.smartTranslateFavoriteButton, dom.smartTranslateStoreState);
  dom.smartTranslateSpeakButton.disabled = true;
  dom.smartTranslateCopyButton.disabled = true;
  setVisible(dom.smartTranslateSideActions, false);
  setVisible(dom.smartTranslateCopyButton, false);
}

function renderSmartTranslateStreaming(chunk) {
  dom.smartTranslateOutputWrap.classList.remove('is-word-mode');
  dom.smartTranslateOutput.classList.remove('empty-zone', 'has-copy-action', 'is-word-card');
  const targetLang = chunk.targetLanguage || getDefaultTargetLanguage();
  dom.smartTranslateOutput.innerHTML = `
    <div class="translation-block">
      <span class="language-badge">${escapeHtml(targetLang)}</span>
      <p>${escapeHtml(chunk.partialTranslated)}<span class="streaming-caret"></span></p>
    </div>
  `;
}

function renderSmartTranslateResult(result, record) {
  sessions.smartTranslate = buildSession(result, record, result.inputText || dom.smartTranslateInput.value, 'smart_translate');
  const isWord = isWordCardResult(result);
  dom.smartTranslateOutputWrap.classList.toggle('is-word-mode', isWord);
  dom.smartTranslateOutput.classList.remove('empty-zone');
  dom.smartTranslateOutput.classList.add('has-copy-action');
  dom.smartTranslateOutput.classList.toggle('is-word-card', isWord);
  dom.smartTranslateOutput.innerHTML = buildTranslationResultMarkup(result, 'smartTranslate');
  dom.smartTranslateSpeakButton.disabled = false;
  dom.smartTranslateCopyButton.disabled = false;
  setVisible(dom.smartTranslateSideActions, true);
  setVisible(dom.smartTranslateCopyButton, true);
  renderRecordState(record, dom.smartTranslateStoreButton, dom.smartTranslateFavoriteButton, dom.smartTranslateStoreState);
  prewarmResultSpeech(result);
}

function renderScenarioEmpty(message = '系统会输出中文润色版和目标外语表达。') {
  if (activeSpeech.id.startsWith('scenario-')) stopActiveSpeech();
  sessions.scenario = emptySession();
  dom.scenarioOutput.classList.add('empty-zone');
  dom.scenarioOutput.classList.remove('has-copy-action');
  dom.scenarioOutput.innerHTML = escapeHtml(message);
  dom.scenarioSpeakCnButton.disabled = true;
  dom.scenarioSpeakForeignButton.disabled = true;
  dom.scenarioCopyCnButton.disabled = true;
  dom.scenarioCopyForeignButton.disabled = true;
  setVisible(dom.scenarioSpeakCnButton, false);
  setVisible(dom.scenarioSpeakForeignButton, false);
  setVisible(dom.scenarioCopyCnButton, false);
  setVisible(dom.scenarioCopyForeignButton, false);
  renderRecordState(null, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
}

function renderScenarioLoading() {
  if (activeSpeech.id.startsWith('scenario-')) stopActiveSpeech();
  sessions.scenario = emptySession();
  dom.scenarioOutput.classList.remove('empty-zone');
  dom.scenarioOutput.classList.remove('has-copy-action');
  dom.scenarioOutput.innerHTML = loadingMarkup('正在生成推荐话术...');
  dom.scenarioSpeakCnButton.disabled = true;
  dom.scenarioSpeakForeignButton.disabled = true;
  dom.scenarioCopyCnButton.disabled = true;
  dom.scenarioCopyForeignButton.disabled = true;
  setVisible(dom.scenarioSpeakCnButton, false);
  setVisible(dom.scenarioSpeakForeignButton, false);
  setVisible(dom.scenarioCopyCnButton, false);
  setVisible(dom.scenarioCopyForeignButton, false);
  renderRecordState(null, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
}

function renderScenarioStreaming(chunk) {
  dom.scenarioOutput.classList.remove('empty-zone', 'has-copy-action');
  const targetLang = chunk.targetLanguage || getDefaultTargetLanguage();
  const hasForeign = Boolean(chunk.partialTranslated);
  dom.scenarioOutput.innerHTML = `
    <div class="dual-output scenario-block">
      <div class="language-panel scenario-line">
        <span class="language-badge">中文</span>
        <p>${escapeHtml(chunk.partialPolishedChinese || '润色中...')}${!hasForeign ? '<span class="streaming-caret"></span>' : ''}</p>
        <span class="scenario-copy-slot"></span>
      </div>
      <div class="language-panel scenario-line highlighted">
        <span class="language-badge">${escapeHtml(targetLang)}</span>
        <p>${escapeHtml(chunk.partialTranslated || '翻译中...')}${hasForeign ? '<span class="streaming-caret"></span>' : ''}</p>
        <span class="scenario-copy-slot"></span>
      </div>
    </div>
  `;
}

function renderScenarioResult(result, record) {
  sessions.scenario = buildSession(result, record, result.ideaText || result.inputText || dom.scenarioIdeaInput.value, 'scenario_talk');
  dom.scenarioOutput.classList.remove('empty-zone');
  dom.scenarioOutput.classList.remove('has-copy-action');
  const statusItems = [];
  if (result.tokenSource === 'local_cache') {
    statusItems.push('<button class="micro-action-btn" type="button" data-scenario-action="force-ai" title="跳过缓存，让 AI 重新生成新话术">换个表达</button>');
    statusItems.push('<span class="zero-token-chip is-cache" title="复用历史话术缓存，未消耗 AI Token">本地缓存 · 0 Token</span>');
  }
  if (result.isFallback) {
    statusItems.push(`<span class="fallback-chip" title="${escapeHtml(result.fallbackReason || 'AI 接口暂时不可用，当前显示本地示例')}">本地示例 · API异常</span>`);
  }
  const metaBar = statusItems.length ? `<div class="result-micro-bar">${statusItems.join('')}</div>` : '';
  dom.scenarioOutput.innerHTML = `
    <div class="result-stack">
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
      ${metaBar}
    </div>
    <div class="mini-meta">
      <span>${escapeHtml(result.scene || '未指定场景')}</span>
      <span>${escapeHtml(result.tone || getDefaultTone())}</span>
    </div>
  `;
  dom.scenarioSpeakCnButton.disabled = !normalizeText(result.polishedChinese);
  dom.scenarioSpeakForeignButton.disabled = !normalizeText(result.translatedForeign || result.outputText);
  dom.scenarioCopyCnButton.disabled = false;
  dom.scenarioCopyForeignButton.disabled = false;
  setVisible(dom.scenarioSpeakCnButton, true);
  setVisible(dom.scenarioSpeakForeignButton, true);
  setVisible(dom.scenarioCopyCnButton, true);
  setVisible(dom.scenarioCopyForeignButton, true);
  const cnCopySlot = $('[data-scenario-copy="cn"]');
  const foreignCopySlot = $('[data-scenario-copy="foreign"]');
  if (cnCopySlot) {
    cnCopySlot.appendChild(dom.scenarioSpeakCnButton);
    cnCopySlot.appendChild(dom.scenarioCopyCnButton);
  }
  if (foreignCopySlot) {
    foreignCopySlot.appendChild(dom.scenarioSpeakForeignButton);
    foreignCopySlot.appendChild(dom.scenarioCopyForeignButton);
  }
  renderRecordState(record, dom.scenarioStoreButton, dom.scenarioFavoriteButton, dom.scenarioStoreState);
  prewarmResultSpeech(result);
}

function loadingMarkup(text) {
  return `
    <div class="loading-state">
      <span class="spinner" aria-hidden="true"></span>
      <span>${escapeHtml(text)}</span>
    </div>
  `;
}

function showGenerationToast(result, successMessage) {
  if (result && result.isFallback) {
    showToast('API 异常，已临时展示本地示例');
    return;
  }
  if (result && result.tokenSource === 'local_dict') {
    showToast('本地词典秒出（0 Token）');
    return;
  }
  if (result && result.tokenSource === 'local_cache') {
    showToast('命中本地缓存（0 Token）');
    return;
  }
  if (result && result.tokenSource === 'direct_skip') {
    showToast('无需翻译（0 Token）');
    return;
  }
  showToast(successMessage);
}

async function generateQuick(auto = false, options = {}) {
  const inputText = normalizeText(dom.quickInput.value);
  if (!inputText) {
    if (!auto) showToast('请输入或选中需要翻译的文本');
    dom.quickInput.focus();
    return;
  }

  const requestId = `req_${++streamRequestSeq}`;
  activeStreamRequests.quick = requestId;
  renderQuickLoading();
  setButtonLoading(dom.quickGenerateButton, true, '生成中...');
  try {
    const autoBidirectional = isAutoBidirectional();
    const response = await window.linguaFlow.generate({
      requestId,
      mode: 'quick_translate',
      sourceType: 'quick_translate',
      inputText,
      autoBidirectional,
      targetLanguage: autoBidirectional ? 'auto' : getManualTargetLanguage(),
      forceRefresh: Boolean(options.forceRefresh),
      allowMockFallback: true
    });
    if (activeStreamRequests.quick !== requestId) return;
    renderQuickResult(response.result, response.record);
    showGenerationToast(response.result, '快捷译已生成');
  } catch (error) {
    if (activeStreamRequests.quick !== requestId) return;
    renderQuickEmpty(error.message || '生成失败，请稍后重试。');
    showToast('生成失败');
  } finally {
    if (activeStreamRequests.quick === requestId) {
      activeStreamRequests.quick = '';
      setButtonLoading(dom.quickGenerateButton, false);
    }
  }
}

async function generateSmartTranslate(options = {}) {
  const inputText = normalizeText(dom.smartTranslateInput.value);
  if (!inputText) {
    showToast('请先输入原句');
    dom.smartTranslateInput.focus();
    return;
  }

  const requestId = `req_${++streamRequestSeq}`;
  activeStreamRequests.smartTranslate = requestId;
  renderSmartTranslateLoading();
  setButtonLoading(dom.smartTranslateGenerateButton, true, '直译中...');
  try {
    const autoBidirectional = isAutoBidirectional();
    const response = await window.linguaFlow.generate({
      requestId,
      mode: 'smart_translate',
      sourceType: 'smart_translate',
      inputText,
      autoBidirectional,
      targetLanguage: autoBidirectional ? 'auto' : getManualTargetLanguage(),
      forceRefresh: Boolean(options.forceRefresh),
      allowMockFallback: true
    });
    if (activeStreamRequests.smartTranslate !== requestId) return;
    renderSmartTranslateResult(response.result, response.record);
    showGenerationToast(response.result, '译文已生成');
  } catch (error) {
    if (activeStreamRequests.smartTranslate !== requestId) return;
    renderSmartTranslateEmpty(error.message || '生成失败，请稍后重试。');
    showToast('生成失败');
  } finally {
    if (activeStreamRequests.smartTranslate === requestId) {
      activeStreamRequests.smartTranslate = '';
      setButtonLoading(dom.smartTranslateGenerateButton, false);
    }
  }
}

async function generateScenarioTalk(options = {}) {
  const ideaText = normalizeText(dom.scenarioIdeaInput.value);
  if (!ideaText) {
    showToast('请先输入你的想法');
    dom.scenarioIdeaInput.focus();
    return;
  }

  const requestId = `req_${++streamRequestSeq}`;
  activeStreamRequests.scenario = requestId;
  renderScenarioLoading();
  setButtonLoading(dom.scenarioGenerateButton, true, '生成中...');
  try {
    const response = await window.linguaFlow.generate({
      requestId,
      mode: 'scenario_talk',
      sourceType: 'scenario_talk',
      ideaText,
      inputText: ideaText,
      scene: dom.scenarioSceneSelect.value,
      tone: dom.scenarioToneSelect.value || getDefaultTone(),
      targetLanguage: getDefaultTargetLanguage(),
      forceRefresh: Boolean(options.forceRefresh),
      allowMockFallback: true
    });
    if (activeStreamRequests.scenario !== requestId) return;
    renderScenarioResult(response.result, response.record);
    showGenerationToast(response.result, '场景话术已生成');
  } catch (error) {
    if (activeStreamRequests.scenario !== requestId) return;
    renderScenarioEmpty(error.message || '生成失败，请稍后重试。');
    showToast('生成失败');
  } finally {
    if (activeStreamRequests.scenario === requestId) {
      activeStreamRequests.scenario = '';
      setButtonLoading(dom.scenarioGenerateButton, false);
    }
  }
}

async function replaceQuickResult() {
  const text = sessions.quick.result && (sessions.quick.result.translatedForeign || sessions.quick.result.outputText);
  if (!normalizeText(text)) {
    showToast('暂无可替换译文');
    return;
  }
  stopActiveSpeech();
  const response = await window.linguaFlow.pasteText(text);
  showToast((response && response.message) || '已尝试覆盖原文本');
}

async function handleResultMicroAction(event, slot) {
  const actionButton = event.target.closest('[data-result-action]');
  if (!actionButton) return;
  const session = sessions[slot];
  if (!session || !session.result) return;

  const action = actionButton.dataset.resultAction;
  const result = session.result;

  if (action === 'speak-source' || action === 'speak-source-us' || action === 'speak-source-uk') {
    const localeOverride = action === 'speak-source-us'
      ? 'en-US'
      : (action === 'speak-source-uk' ? 'en-GB' : '');
    await toggleSpeechPlayback({
      id: `${slot}-${action}`,
      text: result.inputText,
      language: result.detectedLanguage,
      localeOverride,
      button: actionButton
    });
    return;
  }

  if (action === 'speak-example') {
    await toggleSpeechPlayback({
      id: `${slot}-example`,
      text: result.example && result.example.source,
      language: result.detectedLanguage,
      button: actionButton
    });
    return;
  }

  if (action === 'force-ai') {
    if (slot === 'quick') await generateQuick(false, { forceRefresh: true });
    else await generateSmartTranslate({ forceRefresh: true });
    return;
  }

  if (action === 'install-voice-packs') {
    showAssistantShell('settings');
    if (dom.voicePackQuickCard) {
      dom.voicePackQuickCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    await startOneClickVoicePackInstall();
    return;
  }

  if (action === 'switch-online-tts') {
    switchToOnlineNeuralTtsUi();
    return;
  }

  if (action === 'override-target') {
    const target = actionButton.dataset.target;
    if (target) {
      await setManualTargetLanguage(target, { sourceContext: slot });
    }
    return;
  }

  if (action === 'reverse-translate') {
    const reversedInput = normalizeText(result.translatedForeign || result.outputText);
    if (!reversedInput) return;
    const nextTarget = result.targetLanguage === '中文'
      ? (result.detectedLanguage && result.detectedLanguage !== '中文' && result.detectedLanguage !== '未知'
        ? result.detectedLanguage
        : getDefaultTargetLanguage())
      : '中文';

    if (slot === 'quick') {
      dom.quickInput.value = reversedInput;
      scheduleQuickWindowResize();
    } else {
      dom.smartTranslateInput.value = reversedInput;
    }

    if (!isAutoBidirectional()) {
      await setManualTargetLanguage(nextTarget, { silent: true, skipAutoRetranslate: true });
    }
    updateDirectionHints();
    if (slot === 'quick') await generateQuick(false);
    else await generateSmartTranslate();
    return;
  }

  if (action === 'to-scenario') {
    const idea = result.detectedLanguage === '中文'
      ? result.inputText
      : (result.targetLanguage === '中文' ? (result.translatedForeign || result.outputText) : result.inputText);
    dom.scenarioIdeaInput.value = normalizeText(idea);
    switchSmartTab('scenarioTalk');
    await generateScenarioTalk();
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
  const targetLang = session.result && session.result.targetLanguage;
  await copyText(text, targetLang === '中文' ? '已复制中文译文' : '已复制外语表达');
}

async function copyScenarioChinese() {
  const text = sessions.scenario.result && sessions.scenario.result.polishedChinese;
  await copyText(text, '已复制中文润色版');
}

function setSpeakButtonState(button, state) {
  if (!button || !button.isConnected) return;
  const mode = state === true ? 'playing' : (state === false ? 'idle' : (state || 'idle'));
  const isPlaying = mode === 'playing';
  const isLoading = mode === 'loading';
  if (!button.dataset.idleTitle) {
    button.dataset.idleTitle = button.getAttribute('title') || '朗读';
  }
  const nextTitle = isPlaying
    ? '停止朗读'
    : (isLoading ? '准备语音中（点击取消）' : button.dataset.idleTitle);
  button.classList.toggle('is-speaking', isPlaying);
  button.classList.toggle('is-audio-loading', isLoading);
  button.setAttribute('aria-pressed', (isPlaying || isLoading) ? 'true' : 'false');
  button.setAttribute('title', nextTitle);
  button.setAttribute('aria-label', nextTitle);

  if (button.classList.contains('speak-pill')) {
    const icon = isLoading ? LOADING_SPEAK_HTML : (isPlaying ? STOP_ICON_SVG : SPEAK_ICON_SVG);
    const label = isLoading ? '准备中' : (isPlaying ? '停止' : '朗读');
    button.innerHTML = `${icon}<span>${label}</span>`;
  } else if (button.classList.contains('word-source-speak')) {
    if (button.dataset.idleLabel === undefined) {
      const labelSpan = button.querySelector('span:not(.speak-spinner)');
      button.dataset.idleLabel = labelSpan ? labelSpan.textContent : '';
    }
    const icon = isLoading ? LOADING_SPEAK_HTML : (isPlaying ? STOP_ICON_SVG : SPEAK_ICON_SVG);
    button.innerHTML = `${icon}<span>${escapeHtml(button.dataset.idleLabel)}</span>`;
  } else if (!button.classList.contains('mini-pill-btn')) {
    button.innerHTML = isLoading ? LOADING_SPEAK_HTML : (isPlaying ? STOP_ICON_SVG : SPEAK_ICON_SVG);
  }
}

function triggerBackgroundPrewarm({ text = '', language = '', locale = '' } = {}) {
  if (getSpeechEngine() !== 'piper' || !voicePackState.hasBinary) return;
  if (!window.linguaFlow || typeof window.linguaFlow.prewarmSpeech !== 'function') return;
  const resolvedLocale = locale || resolveSpeechLocale(language || '英文');
  if (!hasStandaloneVoicePack(resolvedLocale)) return;
  const cleanText = normalizeText(text);
  if (cleanText && cleanText.length > 400) return;

  window.linguaFlow.prewarmSpeech({
    text: cleanText,
    language: language || '英文',
    locale: resolvedLocale,
    englishAccent: resolvedLocale === 'en-GB' ? 'en-GB' : getEnglishAccent(),
    engine: 'piper'
  }).catch(() => {});
}

function prewarmResultSpeech(result) {
  if (!result || getSpeechEngine() !== 'piper' || !voicePackState.hasBinary) return;
  setTimeout(() => {
    const targetLang = result.targetLanguage || getDefaultTargetLanguage();
    const translated = normalizeText(result.translatedForeign || result.outputText);
    if (translated && hasStandaloneVoicePack(resolveSpeechLocale(targetLang))) {
      triggerBackgroundPrewarm({ text: translated, language: targetLang });
    }
    if (isWordCardResult(result) && (result.detectedLanguage === '英文' || detectInputLanguage(result.inputText) === '英文')) {
      const sourceWord = normalizeText(result.inputText);
      const accent = getEnglishAccent();
      if (sourceWord && hasStandaloneVoicePack(accent)) {
        triggerBackgroundPrewarm({ text: sourceWord, language: '英文', locale: accent });
      }
    }
  }, 60);
}

function loadSpeechVoices() {
  if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
    return Promise.resolve([]);
  }
  if (Array.isArray(cachedSpeechVoices) && cachedSpeechVoices.length) {
    return Promise.resolve(cachedSpeechVoices);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing && existing.length) {
    cachedSpeechVoices = existing;
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length) cachedSpeechVoices = list;
      resolve(list);
    };
    const timer = setTimeout(finish, 260);
    window.speechSynthesis.onvoiceschanged = () => {
      clearTimeout(timer);
      finish();
    };
  });
}

function pickSpeechVoice(voices, locale, preferredVoiceName = '', forcePreferred = false) {
  if (!Array.isArray(voices) || !voices.length) {
    return { voice: null, matchedTargetLanguage: false, matchedExactLocale: false };
  }
  const normalizedTarget = String(locale || 'en-US').toLowerCase().replace(/_/g, '-');
  const prefix = normalizedTarget.split('-')[0];
  const normalizeLang = (voice) => String(voice && voice.lang || '').toLowerCase().replace(/_/g, '-');

  if (preferredVoiceName) {
    const chosen = voices.find((voice) => voice.name === preferredVoiceName);
    if (chosen) {
      const chosenLang = normalizeLang(chosen);
      const matchesExact = chosenLang === normalizedTarget;
      const matchesPrefix = chosenLang === prefix || chosenLang.startsWith(`${prefix}-`);
      if (forcePreferred || matchesExact) {
        return { voice: chosen, matchedTargetLanguage: matchesPrefix, matchedExactLocale: matchesExact };
      }
    }
  }

  const exact = voices.filter((voice) => normalizeLang(voice) === normalizedTarget);
  if (exact.length) {
    return {
      voice: exact.find((voice) => voice.localService) || exact[0],
      matchedTargetLanguage: true,
      matchedExactLocale: true
    };
  }
  const prefixMatches = voices.filter((voice) => {
    const lang = normalizeLang(voice);
    return lang === prefix || lang.startsWith(`${prefix}-`);
  });
  if (prefixMatches.length) {
    return {
      voice: prefixMatches.find((voice) => voice.localService) || prefixMatches[0],
      matchedTargetLanguage: true,
      matchedExactLocale: false
    };
  }
  return { voice: null, matchedTargetLanguage: false, matchedExactLocale: false };
}

function clearPlaylistUi() {
  $$('.corpus-card.is-playing-card').forEach((card) => card.classList.remove('is-playing-card'));
  if (dom.corpusPlaylistButton) {
    dom.corpusPlaylistButton.classList.remove('is-speaking');
    dom.corpusPlaylistButton.textContent = '▶ 连播';
  }
}

function stopPlaylistOnly() {
  playlistState.token += 1;
  if (playlistState.pauseTimer) {
    clearTimeout(playlistState.pauseTimer);
    playlistState.pauseTimer = null;
  }
  playlistState.active = false;
  playlistState.index = 0;
  playlistState.total = 0;
  playlistState.cardId = '';
  clearPlaylistUi();
}

function cleanupCurrentAudio() {
  if (currentAudio) {
    try {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.onplaying = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.src = '';
    } catch (_error) {
      // Ignore audio pause errors.
    }
    currentAudio = null;
  }
  if (currentAudioUrl) {
    try {
      URL.revokeObjectURL(currentAudioUrl);
    } catch (_error) {
      // Ignore URL revoke errors.
    }
    currentAudioUrl = '';
  }
}

function stopActiveSpeech(options = {}) {
  if (!options.keepPlaylist) {
    stopPlaylistOnly();
  }
  speechTokenCounter += 1;
  if (activeSpeech.timer) {
    clearTimeout(activeSpeech.timer);
  }
  if (activeSpeech.button) {
    setSpeakButtonState(activeSpeech.button, 'idle');
  }
  activeSpeech = { id: '', button: null, token: 0, timer: null };
  currentUtterance = null;
  cleanupCurrentAudio();

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_error) {
      // Ignore synthesis cancel failures.
    }
  }
  if (nativeSpeechActive && window.linguaFlow && typeof window.linguaFlow.stopSpeaking === 'function') {
    nativeSpeechActive = false;
    window.linguaFlow.stopSpeaking().catch(() => {});
  }
}

function playAudioBytesInRenderer(audioBytes, mimeType, rate, token, onPlaying) {
  return new Promise((resolve) => {
    if (token !== speechTokenCounter) {
      resolve({ ok: false, canceled: true });
      return;
    }

    cleanupCurrentAudio();
    let settled = false;
    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      cleanupCurrentAudio();
      resolve(outcome);
    };

    try {
      const bytes = audioBytes instanceof Uint8Array ? audioBytes : new Uint8Array(audioBytes);
      const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.playbackRate = Number(rate) || 1;
      if ('preservesPitch' in audio) audio.preservesPitch = true;
      if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;

      currentAudio = audio;
      currentAudioUrl = url;

      let notifiedPlaying = false;
      const notifyPlaying = () => {
        if (notifiedPlaying || token !== speechTokenCounter) return;
        notifiedPlaying = true;
        if (typeof onPlaying === 'function') onPlaying();
      };

      audio.onplaying = notifyPlaying;
      audio.onended = () => finish({ ok: true });
      audio.onerror = () => finish({ ok: false, fallback: true });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(notifyPlaying).catch(() => finish({ ok: false, fallback: true }));
      } else {
        notifyPlaying();
      }
    } catch (_error) {
      finish({ ok: false, fallback: true });
    }
  });
}

async function speakWithWebSpeech(text, locale, token, options = {}) {
  if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
    return { ok: false, fallback: true };
  }

  const voices = await loadSpeechVoices();
  if (token !== speechTokenCounter) {
    return { ok: false, canceled: true };
  }
  if (!voices.length) {
    return { ok: false, fallback: true };
  }

  const preferredVoice = options.voiceName !== undefined ? options.voiceName : getSpeechVoiceName();
  const picked = pickSpeechVoice(voices, locale, preferredVoice, Boolean(options.forceVoice));
  const missingExactAccent = (locale === 'en-US' || locale === 'en-GB') && !picked.matchedExactLocale;
  const missingLang = !picked.matchedTargetLanguage;

  if (missingExactAccent || missingLang) {
    const label = localeDisplayName(locale, options.languageLabel);
    if (locale === 'en-US' || locale === 'en-GB') {
      showToast(`当前「${label}」缺少独立离线语音包与对应系统语音，可在「设置 → 语音朗读」一键下载独立包，或切换为「在线神经语音」`, 4400);
    } else {
      showToast(`当前语言（${label}）暂无对应的独立离线语音包或系统本地语音，可在「设置 → 语音朗读」切换语音引擎为「在线神经语音」`, 4400);
    }
  }

  return new Promise((resolve) => {
    let settled = false;
    let started = false;

    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      if (activeSpeech.token === token && activeSpeech.timer) {
        clearTimeout(activeSpeech.timer);
        activeSpeech.timer = null;
      }
      if (currentUtterance === utterance) {
        currentUtterance = null;
      }
      resolve(outcome);
    };

    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    if (picked.voice) utterance.voice = picked.voice;
    utterance.rate = Number(options.rate) || getSpeechRate();
    currentUtterance = utterance;

    utterance.onstart = () => {
      started = true;
      if (activeSpeech.token === token && activeSpeech.timer) {
        clearTimeout(activeSpeech.timer);
        activeSpeech.timer = null;
      }
      if (typeof options.onPlaying === 'function') {
        options.onPlaying();
      }
    };
    utterance.onend = () => finish({ ok: true });
    utterance.onerror = (event) => {
      const code = event && event.error;
      if (code === 'canceled' || code === 'interrupted') {
        finish({ ok: false, canceled: true });
        return;
      }
      finish({ ok: false, fallback: true });
    };

    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (_error) {
      finish({ ok: false, fallback: true });
      return;
    }

    activeSpeech.timer = setTimeout(() => {
      if (!started && !settled) {
        try {
          window.speechSynthesis.cancel();
        } catch (_error) {
          // Ignore cancel error before native fallback.
        }
        finish({ ok: false, fallback: true });
      }
    }, 550);
  });
}

async function runSingleSpeech({ text, language, localeOverride, token, rate, voiceName, forceVoice, engineOverride, button }) {
  const resolvedLang = (language && SPEECH_LANG_MAP[language]) ? language : detectInputLanguage(text);
  const locale = resolveSpeechLocale(resolvedLang, localeOverride);
  const effectiveRate = Number(rate) || getSpeechRate();
  const effectiveVoice = voiceName !== undefined ? voiceName : getSpeechVoiceName();
  const effectiveEngine = engineOverride || getSpeechEngine();
  const markPlaying = () => {
    if (token === speechTokenCounter && button) {
      setSpeakButtonState(button, 'playing');
    }
  };

  // Fast Path: synthesize via warm main-process engine (Piper / OpenAI TTS) and play directly in Electron HTML5 <audio>
  // (zero PowerShell / OS player launch overhead, < 30ms on cache hit, identical across Win / macOS / Linux).
  if (effectiveEngine !== 'system' && window.linguaFlow) {
    if (typeof window.linguaFlow.synthesizeSpeech === 'function') {
      try {
        const synthResult = await window.linguaFlow.synthesizeSpeech({
          text,
          language: resolvedLang,
          locale,
          englishAccent: locale === 'en-GB' ? 'en-GB' : getEnglishAccent(),
          rate: effectiveRate,
          voiceName: effectiveVoice,
          engine: effectiveEngine
        });
        if (token !== speechTokenCounter) return { ok: false, canceled: true };
        if (synthResult && synthResult.ok && synthResult.audioBytes) {
          const played = await playAudioBytesInRenderer(
            synthResult.audioBytes,
            synthResult.mimeType,
            effectiveRate,
            token,
            markPlaying
          );
          if (token !== speechTokenCounter) return { ok: false, canceled: true };
          if (played && played.ok) return { ok: true };
          if (played && played.fallback && typeof window.linguaFlow.speakText === 'function') {
            nativeSpeechActive = true;
            markPlaying();
            const osFallback = await window.linguaFlow.speakText({
              text,
              language: resolvedLang,
              locale,
              englishAccent: locale === 'en-GB' ? 'en-GB' : getEnglishAccent(),
              rate: effectiveRate,
              voiceName: effectiveVoice,
              engine: effectiveEngine,
              strictEngine: true
            });
            nativeSpeechActive = false;
            if (token !== speechTokenCounter) return { ok: false, canceled: true };
            if (osFallback && osFallback.ok) return { ok: true };
          }
        } else if (synthResult && synthResult.message && !synthResult.silentFallback) {
          showToast(synthResult.message, 3200);
        }
      } catch (error) {
        if (token !== speechTokenCounter) return { ok: false, canceled: true };
        showToast((error && error.message) ? `${error.message}，已切回系统语音` : '独立语音包不可用，已切回系统语音');
      }
    } else if (typeof window.linguaFlow.speakText === 'function') {
      try {
        nativeSpeechActive = true;
        markPlaying();
        const engineResult = await window.linguaFlow.speakText({
          text,
          language: resolvedLang,
          locale,
          englishAccent: locale === 'en-GB' ? 'en-GB' : getEnglishAccent(),
          rate: effectiveRate,
          voiceName: effectiveVoice,
          engine: effectiveEngine,
          strictEngine: true
        });
        nativeSpeechActive = false;
        if (token !== speechTokenCounter) return { ok: false, canceled: true };
        if (engineResult && engineResult.ok) {
          return { ok: true };
        }
        if (engineResult && engineResult.message && !engineResult.silentFallback) {
          showToast(engineResult.message, 3200);
        }
      } catch (error) {
        nativeSpeechActive = false;
        if (token !== speechTokenCounter) return { ok: false, canceled: true };
        showToast((error && error.message) ? `${error.message}，已切回系统语音` : '独立语音包不可用，已切回系统语音');
      }
    }
  }

  const webResult = await speakWithWebSpeech(text, locale, token, {
    rate: effectiveRate,
    voiceName: effectiveVoice,
    forceVoice,
    languageLabel: resolvedLang,
    onPlaying: markPlaying
  });
  if (token !== speechTokenCounter) return { ok: false, canceled: true };

  if (!webResult.ok && webResult.fallback) {
    if (window.linguaFlow && typeof window.linguaFlow.speakText === 'function') {
      nativeSpeechActive = true;
      markPlaying();
      const nativeResult = await window.linguaFlow.speakText({
        text,
        language: resolvedLang,
        locale,
        englishAccent: locale === 'en-GB' ? 'en-GB' : getEnglishAccent(),
        rate: effectiveRate,
        voiceName: effectiveVoice,
        engine: 'system'
      });
      nativeSpeechActive = false;
      if (token !== speechTokenCounter) return { ok: false, canceled: true };
      if (nativeResult && nativeResult.ok === false) {
        showToast(nativeResult.message || '语音播放失败');
        return { ok: false };
      }
      return { ok: true };
    }
    showToast('当前环境暂不支持语音朗读');
    return { ok: false };
  }
  return webResult;
}

async function toggleSpeechPlayback({ id, text, language, localeOverride, button, rate, voiceName, forceVoice, engineOverride }) {
  const cleanText = normalizeText(text);
  if (!cleanText) {
    showToast('暂无可朗读内容');
    return;
  }

  if (activeSpeech.id === id) {
    stopActiveSpeech();
    return;
  }

  stopActiveSpeech();
  const token = ++speechTokenCounter;
  activeSpeech = { id, button, token, timer: null };
  setSpeakButtonState(button, 'loading');

  try {
    await runSingleSpeech({
      text: cleanText,
      language,
      localeOverride,
      token,
      rate,
      voiceName,
      forceVoice,
      engineOverride,
      button
    });
  } catch (error) {
    if (token === speechTokenCounter) {
      showToast((error && error.message) || '语音播放失败，请检查音频设备');
    }
  } finally {
    if (token === speechTokenCounter) {
      setSpeakButtonState(button, 'idle');
      activeSpeech = { id: '', button: null, token: 0, timer: null };
    }
  }
}

function sleepCancelable(ms, playlistToken) {
  return new Promise((resolve) => {
    playlistState.pauseTimer = setTimeout(() => {
      playlistState.pauseTimer = null;
      resolve(playlistState.active && playlistState.token === playlistToken);
    }, ms);
  });
}

function getCurrentCorpusRows() {
  let rows = [];
  if (activeCorpusView === 'favorite') {
    rows = corpusItems.filter((item) => item.isFavorited);
  } else if (activeCorpusView === 'today') {
    rows = todayRecords;
  } else {
    rows = corpusItems;
  }
  return filterRows(rows);
}

async function toggleCorpusPlaylist() {
  if (playlistState.active) {
    stopActiveSpeech();
    showToast('已停止连播');
    return;
  }

  const rows = getCurrentCorpusRows();
  if (!rows.length) {
    showToast('当前列表没有可连播的语料');
    return;
  }

  stopActiveSpeech();
  const myPlaylistToken = ++playlistState.token;
  playlistState.active = true;
  playlistState.total = rows.length;
  dom.corpusPlaylistButton.classList.add('is-speaking');

  try {
    for (let i = 0; i < rows.length; i += 1) {
      if (!playlistState.active || playlistState.token !== myPlaylistToken) return;

      const item = rows[i];
      const display = resolveCardDisplay(item, activeCorpusView !== 'today');
      const text = normalizeText(display.targetText || display.sourceText);
      if (!text) continue;

      playlistState.index = i + 1;
      playlistState.cardId = item.id;
      dom.corpusPlaylistButton.textContent = `■ ${i + 1}/${rows.length}`;

      $$('.corpus-card.is-playing-card').forEach((card) => card.classList.remove('is-playing-card'));
      const activeCard = dom.corpusList.querySelector(`.corpus-card[data-id="${item.id}"]`);
      if (activeCard) {
        activeCard.classList.add('is-playing-card');
        activeCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      stopActiveSpeech({ keepPlaylist: true });
      const speechToken = ++speechTokenCounter;
      activeSpeech = { id: `playlist-${item.id}`, button: null, token: speechToken, timer: null };

      // Silently pre-synthesize the next card while the current card plays for gapless playback.
      if (i + 1 < rows.length) {
        const nextDisplay = resolveCardDisplay(rows[i + 1], activeCorpusView !== 'today');
        const nextText = normalizeText(nextDisplay.targetText || nextDisplay.sourceText);
        if (nextText) {
          triggerBackgroundPrewarm({
            text: nextText,
            language: nextDisplay.targetText ? nextDisplay.targetLang : nextDisplay.sourceLang
          });
        }
      }

      await runSingleSpeech({
        text,
        language: display.targetText ? display.targetLang : display.sourceLang,
        token: speechToken
      });

      if (!playlistState.active || playlistState.token !== myPlaylistToken) return;
      if (i < rows.length - 1) {
        const shouldContinue = await sleepCancelable(520, myPlaylistToken);
        if (!shouldContinue) return;
      }
    }

    if (playlistState.active && playlistState.token === myPlaylistToken) {
      stopActiveSpeech();
      showToast('当前列表连播完成');
    }
  } catch (error) {
    if (playlistState.token === myPlaylistToken) {
      stopActiveSpeech();
      showToast((error && error.message) || '连播中断，请检查音频设备');
    }
  }
}

async function speakSessionResult(sessionKey, button) {
  const session = sessions[sessionKey];
  const text = session && session.result && (session.result.translatedForeign || session.result.outputText);
  const language = session && session.result && session.result.targetLanguage;
  await toggleSpeechPlayback({ id: sessionKey, text, language, button });
}

async function speakScenarioChinese() {
  const text = sessions.scenario.result && sessions.scenario.result.polishedChinese;
  await toggleSpeechPlayback({
    id: 'scenario-cn',
    text,
    language: '中文',
    button: dom.scenarioSpeakCnButton
  });
}

async function speakScenarioForeign() {
  const result = sessions.scenario.result;
  const text = result && (result.translatedForeign || result.outputText);
  const language = result && result.targetLanguage;
  await toggleSpeechPlayback({
    id: 'scenario-foreign',
    text,
    language,
    button: dom.scenarioSpeakForeignButton
  });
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
  if (playlistState.active || activeSpeech.id.startsWith('corpus-') || activeSpeech.id.startsWith('record-')) {
    stopActiveSpeech();
  }
  const allCount = corpusItems.length;
  const favoriteCount = corpusItems.filter((item) => item.isFavorited).length;
  const todayCount = todayRecords.length;
  const countByView = { all: allCount, favorite: favoriteCount, today: todayCount };
  $$('[data-corpus-view]').forEach((button) => {
    const badge = button.querySelector('span');
    if (badge) badge.textContent = countByView[button.dataset.corpusView] || 0;
  });

  const rows = getCurrentCorpusRows();
  if (dom.corpusPlaylistButton) {
    dom.corpusPlaylistButton.disabled = !rows.length;
  }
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

function resolveCardDisplay(item, isCorpus) {
  const isScenario = item.sourceType === 'scenario_talk';
  const targetLang = item.targetLanguage || getDefaultTargetLanguage();
  const targetText = isCorpus
    ? (item.translatedText || '')
    : (item.translatedForeign || item.outputText || '');

  if (isScenario) {
    return {
      isScenario: true,
      sourceLang: '中文',
      sourceText: item.polishedChinese || '',
      targetLang,
      targetText,
      sourceCopyLabel: '复制中文',
      targetCopyLabel: '复制外语'
    };
  }

  const sourceText = isCorpus ? (item.originalText || '') : (item.inputText || '');
  const rawDetected = item.detectedLanguage && item.detectedLanguage !== '未知'
    ? item.detectedLanguage
    : detectInputLanguage(sourceText);
  const sourceLang = rawDetected !== '未知' ? rawDetected : '原文';
  let sourceCopyLabel = sourceLang === '中文' ? '复制中文' : `复制${sourceLang}`;
  let targetCopyLabel = targetLang === '中文' ? '复制中文' : `复制${targetLang}`;

  if (sourceCopyLabel === targetCopyLabel) {
    sourceCopyLabel = '复制原文';
    targetCopyLabel = '复制译文';
  }

  return {
    isScenario: false,
    sourceLang,
    sourceText,
    targetLang,
    targetText,
    sourceCopyLabel,
    targetCopyLabel
  };
}

function renderCorpusCard(item) {
  const display = resolveCardDisplay(item, true);
  const idea = display.isScenario && item.ideaText ? `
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
      ${display.sourceText ? `
        <div class="corpus-text has-speak">
          <span>${escapeHtml(display.sourceLang)}</span>
          <p>${escapeHtml(display.sourceText)}</p>
          <button class="corpus-speak-btn" type="button" data-action="speak-corpus-source" title="朗读${escapeHtml(display.sourceLang)}" aria-label="朗读${escapeHtml(display.sourceLang)}">${SPEAK_ICON_SVG}</button>
        </div>
      ` : ''}
      <div class="corpus-text foreign has-speak">
        <span>${escapeHtml(display.targetLang)}</span>
        <p>${escapeHtml(display.targetText)}</p>
        <button class="corpus-speak-btn" type="button" data-action="speak-corpus-target" title="朗读${escapeHtml(display.targetLang)}" aria-label="朗读${escapeHtml(display.targetLang)}">${SPEAK_ICON_SVG}</button>
      </div>
      <div class="card-actions">
        <button class="btn" type="button" data-action="copy-corpus-cn">${escapeHtml(display.sourceCopyLabel)}</button>
        <button class="btn btn-primary" type="button" data-action="copy-corpus-foreign">${escapeHtml(display.targetCopyLabel)}</button>
        <button class="btn btn-danger" type="button" data-action="delete-corpus">删除</button>
      </div>
    </article>
  `;
}

function renderGenerationRecordCard(item) {
  const display = resolveCardDisplay(item, false);
  const idea = display.isScenario && item.ideaText ? `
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
      ${display.sourceText ? `
        <div class="corpus-text has-speak">
          <span>${escapeHtml(display.sourceLang)}</span>
          <p>${escapeHtml(display.sourceText)}</p>
          <button class="corpus-speak-btn" type="button" data-action="speak-record-source" title="朗读${escapeHtml(display.sourceLang)}" aria-label="朗读${escapeHtml(display.sourceLang)}">${SPEAK_ICON_SVG}</button>
        </div>
      ` : ''}
      <div class="corpus-text foreign has-speak">
        <span>${escapeHtml(display.targetLang)}</span>
        <p>${escapeHtml(display.targetText)}</p>
        <button class="corpus-speak-btn" type="button" data-action="speak-record-target" title="朗读${escapeHtml(display.targetLang)}" aria-label="朗读${escapeHtml(display.targetLang)}">${SPEAK_ICON_SVG}</button>
      </div>
      <div class="card-actions">
        <button class="btn" type="button" data-action="copy-record-cn">${escapeHtml(display.sourceCopyLabel)}</button>
        <button class="btn btn-primary" type="button" data-action="copy-record-foreign">${escapeHtml(display.targetCopyLabel)}</button>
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
    const display = resolveCardDisplay(item, true);

    if (action === 'speak-corpus-source') {
      await toggleSpeechPlayback({
        id: `corpus-source-${item.id}`,
        text: display.sourceText,
        language: display.sourceLang,
        button
      });
      return;
    }
    if (action === 'speak-corpus-target') {
      await toggleSpeechPlayback({
        id: `corpus-target-${item.id}`,
        text: display.targetText,
        language: display.targetLang,
        button
      });
      return;
    }
    if (action === 'copy-corpus-cn') {
      await copyText(display.sourceText || item.ideaText, `已复制${display.sourceLang}内容`);
      await window.linguaFlow.incrementCopyCount(item.id, display.sourceLang === '中文' ? 'chinese' : 'foreign');
    }
    if (action === 'copy-corpus-foreign') {
      await copyText(display.targetText, `已复制${display.targetLang}译文`);
      await window.linguaFlow.incrementCopyCount(item.id, display.targetLang === '中文' ? 'chinese' : 'foreign');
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
  const display = resolveCardDisplay(record, false);
  if (action === 'speak-record-source') {
    await toggleSpeechPlayback({
      id: `record-source-${record.id}`,
      text: display.sourceText,
      language: display.sourceLang,
      button
    });
    return;
  }
  if (action === 'speak-record-target') {
    await toggleSpeechPlayback({
      id: `record-target-${record.id}`,
      text: display.targetText,
      language: display.targetLang,
      button
    });
    return;
  }
  if (action === 'copy-record-cn') {
    await copyText(display.sourceText || record.ideaText, `已复制${display.sourceLang}内容`);
  }
  if (action === 'copy-record-foreign') {
    await copyText(display.targetText, `已复制${display.targetLang}译文`);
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
  if (dom.autoBidirectionalSetting) dom.autoBidirectionalSetting.checked = isAutoBidirectional();
  if (dom.preferOfflineCacheSetting) dom.preferOfflineCacheSetting.checked = isPreferOfflineCache();
  if (dom.ttsEndpointInput) dom.ttsEndpointInput.value = settings.ttsEndpoint || '';
  if (dom.ttsModelInput) dom.ttsModelInput.value = settings.ttsModel || 'tts-1';
  if (dom.ttsVoiceUsInput) dom.ttsVoiceUsInput.value = settings.ttsVoiceUs || 'alloy';
  if (dom.ttsVoiceUkInput) dom.ttsVoiceUkInput.value = settings.ttsVoiceUk || 'fable';
  if (dom.ttsApiKeyInput) dom.ttsApiKeyInput.value = settings.ttsApiKey || '';
  dom.providerSelect.value = settings.provider || 'mock';
  dom.modelNameInput.value = settings.modelName || 'deepseek-v4-flash';
  dom.apiKeyInput.value = settings.apiKey || '';
  dom.endpointInput.value = settings.endpoint || 'https://api.deepseek.com';
  renderTranslateModeControls();
  renderSpeechControls();
  populateVoiceSettings();
  refreshTokenAndVoicePackStats();
}

function validateSettingsPatch(patch) {
  if (patch.speechEngine === 'openai-tts') {
    if (!patch.ttsEndpoint) return '使用在线 TTS 时请填写 TTS 接口地址';
    if (!patch.ttsApiKey) return '使用在线 TTS 时请填写 TTS API Key';
    try {
      new URL(patch.ttsEndpoint);
    } catch (_error) {
      return 'TTS 接口地址格式不正确';
    }
  }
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
  const previousAutoBidirectional = isAutoBidirectional();
  const patch = {
    provider: dom.providerSelect.value,
    defaultTargetLanguage: dom.defaultTargetLanguage.value,
    defaultTone: dom.defaultTone.value,
    autoBidirectional: dom.autoBidirectionalSetting ? dom.autoBidirectionalSetting.checked : isAutoBidirectional(),
    preferOfflineCache: dom.preferOfflineCacheSetting ? dom.preferOfflineCacheSetting.checked : isPreferOfflineCache(),
    manualTargetLanguage: getManualTargetLanguage(),
    englishAccent: dom.englishAccentSelect ? dom.englishAccentSelect.value : getEnglishAccent(),
    speechRate: dom.speechRateSelect ? Number(dom.speechRateSelect.value) : getSpeechRate(),
    speechEngine: dom.speechEngineSelect ? dom.speechEngineSelect.value : getSpeechEngine(),
    speechVoice: dom.speechVoiceSelect ? dom.speechVoiceSelect.value : getSpeechVoiceName(),
    ttsEndpoint: dom.ttsEndpointInput ? dom.ttsEndpointInput.value.trim() : '',
    ttsModel: dom.ttsModelInput ? (dom.ttsModelInput.value.trim() || 'tts-1') : 'tts-1',
    ttsVoiceUs: dom.ttsVoiceUsInput ? (dom.ttsVoiceUsInput.value.trim() || 'alloy') : 'alloy',
    ttsVoiceUk: dom.ttsVoiceUkInput ? (dom.ttsVoiceUkInput.value.trim() || 'fable') : 'fable',
    ttsApiKey: dom.ttsApiKeyInput ? dom.ttsApiKeyInput.value.trim() : '',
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
    toneChanged: previousTone !== getDefaultTone(),
    autoBidirectionalChanged: previousAutoBidirectional !== isAutoBidirectional()
  });
  renderSettings();
  showToast('设置已保存');
}

function invalidateSessionsAfterSettingsChange({ targetLanguageChanged, toneChanged, autoBidirectionalChanged }) {
  if (targetLanguageChanged) {
    renderQuickEmpty('默认目标语言已变更，请重新生成译文。');
    renderSmartTranslateEmpty('默认目标语言已变更，请重新生成译文。');
    renderScenarioEmpty('默认目标语言已变更，请重新生成推荐话术。');
    return;
  }

  if (autoBidirectionalChanged) {
    renderQuickEmpty('互译模式已变更，请重新生成译文。');
    renderSmartTranslateEmpty('互译模式已变更，请重新生成译文。');
  }

  if (toneChanged) {
    renderScenarioEmpty('默认语气已变更，请重新生成推荐话术。');
  }
}

function hydrateQuickFromAssistant() {
  if (activeSmartTab === 'smartTranslate') {
    const inputText = normalizeText(dom.smartTranslateInput.value);
    if (inputText) dom.quickInput.value = inputText;
    updateDirectionHints();

    if (isSessionValid(sessions.smartTranslate, inputText, {
      allowedModes: ['smart_translate', 'quick_translate']
    })) {
      renderQuickResult(sessions.smartTranslate.result, sessions.smartTranslate.record);
      return;
    }
  }

  updateDirectionHints();
  if (!isSessionValid(sessions.quick, normalizeText(dom.quickInput.value), {
    allowedModes: ['quick_translate', 'smart_translate']
  })) {
    renderQuickEmpty('当前输入或目标语言已变化，请重新生成译文。');
  }
}

function hydrateAssistantFromQuick() {
  const inputText = normalizeText(dom.quickInput.value);
  if (inputText) dom.smartTranslateInput.value = inputText;
  updateDirectionHints();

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
  updateDirectionHints();
  dom.quickInput.focus();
}

function clearSmartTranslate() {
  dom.smartTranslateInput.value = '';
  renderSmartTranslateEmpty();
  updateDirectionHints();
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

  dom.quickAutoToggle.addEventListener('change', () => setAutoBidirectionalMode(dom.quickAutoToggle.checked, { sourceContext: 'quick' }));
  dom.smartAutoToggle.addEventListener('change', () => setAutoBidirectionalMode(dom.smartAutoToggle.checked, { sourceContext: 'smartTranslate' }));
  dom.quickDirectionHint.addEventListener('click', () => {
    setAutoBidirectionalMode(false, {
      preferredManualTarget: getEffectiveTargetLanguage(dom.quickInput.value),
      focusSelect: dom.quickTargetSelect,
      skipAutoRetranslate: true
    });
  });
  dom.smartDirectionHint.addEventListener('click', () => {
    setAutoBidirectionalMode(false, {
      preferredManualTarget: getEffectiveTargetLanguage(dom.smartTranslateInput.value),
      focusSelect: dom.smartTargetSelect,
      skipAutoRetranslate: true
    });
  });
  dom.quickTargetSelect.addEventListener('change', () => setManualTargetLanguage(dom.quickTargetSelect.value, { sourceContext: 'quick' }));
  dom.smartTargetSelect.addEventListener('change', () => setManualTargetLanguage(dom.smartTargetSelect.value, { sourceContext: 'smartTranslate' }));

  dom.quickGenerateButton.addEventListener('click', () => generateQuick(false));
  dom.quickClearButton.addEventListener('click', clearQuick);
  dom.quickAccentButton.addEventListener('click', toggleEnglishAccent);
  dom.quickSpeedButton.addEventListener('click', cycleSpeechRate);
  dom.quickSpeakButton.addEventListener('click', () => speakSessionResult('quick', dom.quickSpeakButton));
  dom.quickCopyButton.addEventListener('click', () => copySessionForeign('quick'));
  dom.quickReplaceButton.addEventListener('click', replaceQuickResult);
  dom.quickStoreButton.addEventListener('click', () => toggleStore('quick'));
  dom.quickResultBody.addEventListener('click', (event) => handleResultMicroAction(event, 'quick'));

  dom.smartTranslateGenerateButton.addEventListener('click', () => generateSmartTranslate());
  dom.smartTranslateClearButton.addEventListener('click', clearSmartTranslate);
  dom.smartAccentButton.addEventListener('click', toggleEnglishAccent);
  dom.smartSpeedButton.addEventListener('click', cycleSpeechRate);
  dom.smartTranslateSpeakButton.addEventListener('click', () => speakSessionResult('smartTranslate', dom.smartTranslateSpeakButton));
  dom.smartTranslateCopyButton.addEventListener('click', () => copySessionForeign('smartTranslate'));
  dom.smartTranslateStoreButton.addEventListener('click', () => toggleStore('smartTranslate'));
  dom.smartTranslateFavoriteButton.addEventListener('click', () => toggleFavorite('smartTranslate'));
  dom.smartTranslateOutput.addEventListener('click', (event) => handleResultMicroAction(event, 'smartTranslate'));

  dom.scenarioGenerateButton.addEventListener('click', () => generateScenarioTalk());
  dom.scenarioClearButton.addEventListener('click', clearScenario);
  dom.scenarioAccentButton.addEventListener('click', toggleEnglishAccent);
  dom.scenarioSpeedButton.addEventListener('click', cycleSpeechRate);
  dom.scenarioSpeakCnButton.addEventListener('click', speakScenarioChinese);
  dom.scenarioCopyCnButton.addEventListener('click', copyScenarioChinese);
  dom.scenarioSpeakForeignButton.addEventListener('click', speakScenarioForeign);
  dom.scenarioCopyForeignButton.addEventListener('click', () => copySessionForeign('scenario'));
  dom.scenarioStoreButton.addEventListener('click', () => toggleStore('scenario'));
  dom.scenarioFavoriteButton.addEventListener('click', () => toggleFavorite('scenario'));
  dom.scenarioOutput.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('[data-scenario-action="force-ai"]');
    if (actionBtn) generateScenarioTalk({ forceRefresh: true });
  });

  dom.corpusPlaylistButton.addEventListener('click', toggleCorpusPlaylist);
  dom.testVoiceUsButton.addEventListener('click', () => {
    toggleSpeechPlayback({
      id: 'settings-test-us',
      text: 'Schedule, trace, and data. This is an American English voice preview.',
      language: '英文',
      localeOverride: 'en-US',
      button: dom.testVoiceUsButton,
      rate: Number(dom.speechRateSelect.value) || getSpeechRate(),
      voiceName: dom.speechVoiceSelect.value,
      engineOverride: dom.speechEngineSelect ? dom.speechEngineSelect.value : getSpeechEngine()
    });
  });
  dom.testVoiceUkButton.addEventListener('click', () => {
    toggleSpeechPlayback({
      id: 'settings-test-uk',
      text: 'Schedule, trace, and data. This is a British English voice preview.',
      language: '英文',
      localeOverride: 'en-GB',
      button: dom.testVoiceUkButton,
      rate: Number(dom.speechRateSelect.value) || getSpeechRate(),
      voiceName: dom.speechVoiceSelect.value,
      engineOverride: dom.speechEngineSelect ? dom.speechEngineSelect.value : getSpeechEngine()
    });
  });
  dom.testVoiceCnButton.addEventListener('click', () => {
    toggleSpeechPlayback({
      id: 'settings-test-cn',
      text: '你好，这是 LinguaFlow 中文语音试听。',
      language: '中文',
      localeOverride: 'zh-CN',
      button: dom.testVoiceCnButton,
      rate: Number(dom.speechRateSelect.value) || getSpeechRate(),
      voiceName: dom.speechVoiceSelect.value,
      engineOverride: dom.speechEngineSelect ? dom.speechEngineSelect.value : getSpeechEngine()
    });
  });
  dom.installVoicePackButton.addEventListener('click', startOneClickVoicePackInstall);
  dom.cancelVoicePackButton.addEventListener('click', async () => {
    if (window.linguaFlow && window.linguaFlow.cancelVoicePackInstall) {
      await window.linguaFlow.cancelVoicePackInstall();
    }
  });
  dom.switchOnlineTtsButton.addEventListener('click', switchToOnlineNeuralTtsUi);
  dom.defaultTargetLanguage.addEventListener('change', renderVoiceMissingNotice);
  dom.englishAccentSelect.addEventListener('change', renderVoiceMissingNotice);
  dom.speechEngineSelect.addEventListener('change', renderVoiceMissingNotice);
  dom.toggleVoicePackButton.addEventListener('click', () => {
    dom.voicePackFields.classList.toggle('hidden');
    dom.toggleVoicePackButton.textContent = dom.voicePackFields.classList.contains('hidden')
      ? '展开独立语音包配置'
      : '收起独立语音包配置';
  });
  dom.openVoicePackFolderButton.addEventListener('click', async () => {
    if (window.linguaFlow && window.linguaFlow.openLocalFolder) {
      await window.linguaFlow.openLocalFolder('voice-packs');
      refreshTokenAndVoicePackStats();
    }
  });
  dom.openDictFolderButton.addEventListener('click', async () => {
    if (window.linguaFlow && window.linguaFlow.openLocalFolder) {
      await window.linguaFlow.openLocalFolder('dictionaries');
      refreshTokenAndVoicePackStats();
    }
  });
  dom.clearCacheButton.addEventListener('click', async () => {
    if (window.linguaFlow && window.linguaFlow.clearTranslationCache) {
      await window.linguaFlow.clearTranslationCache();
      refreshTokenAndVoicePackStats();
      showToast('已清空本地翻译缓存');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!dom.confirmModal.classList.contains('hidden')) {
        cancelDeleteCorpus();
        return;
      }
      if (activeSpeech.id || playlistState.active) {
        stopActiveSpeech();
        showToast('已停止朗读');
        return;
      }
      if (!dom.quickShell.classList.contains('hidden') && window.linguaFlow.hideWindow) {
        window.linguaFlow.hideWindow();
      }
      return;
    }

    const lowerKey = String(event.key || '').toLowerCase();
    const isCopyKey = lowerKey === 'c' || event.code === 'KeyC';
    const isSpeakKey = lowerKey === 's' || event.code === 'KeyS';
    const isPlayAltKey = lowerKey === 'p' || event.code === 'KeyP';

    if ((event.ctrlKey || event.metaKey) && event.shiftKey && isCopyKey) {
      const selected = window.getSelection ? window.getSelection().toString() : '';
      if (selected) return;
      if (!dom.quickShell.classList.contains('hidden') && sessions.quick.result) {
        event.preventDefault();
        copySessionForeign('quick');
      } else if (activeMainSection === 'generate' && activeSmartTab === 'smartTranslate' && sessions.smartTranslate.result) {
        event.preventDefault();
        copySessionForeign('smartTranslate');
      } else if (activeMainSection === 'generate' && activeSmartTab === 'scenarioTalk' && sessions.scenario.result) {
        event.preventDefault();
        copySessionForeign('scenario');
      }
      return;
    }

    if ((event.altKey && isSpeakKey) || ((event.ctrlKey || event.metaKey) && event.shiftKey && isPlayAltKey)) {
      if (!dom.quickShell.classList.contains('hidden') && sessions.quick.result) {
        event.preventDefault();
        speakSessionResult('quick', dom.quickSpeakButton);
      } else if (activeMainSection === 'generate' && activeSmartTab === 'smartTranslate' && sessions.smartTranslate.result) {
        event.preventDefault();
        speakSessionResult('smartTranslate', dom.smartTranslateSpeakButton);
      } else if (activeMainSection === 'generate' && activeSmartTab === 'scenarioTalk' && sessions.scenario.result) {
        event.preventDefault();
        speakScenarioForeign();
      }
    }
  });

  window.addEventListener('beforeunload', stopActiveSpeech);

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
  dom.quickInput.addEventListener('input', () => {
    scheduleQuickWindowResize();
    updateDirectionHints();
  });
  dom.smartTranslateInput.addEventListener('input', updateDirectionHints);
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
    updateDirectionHints();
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

  if (typeof window.linguaFlow.onGenerateStream === 'function') {
    window.linguaFlow.onGenerateStream((chunk) => {
      if (!chunk || !chunk.requestId) return;
      if (chunk.requestId === activeStreamRequests.quick && chunk.partialTranslated) {
        renderQuickStreaming(chunk);
        return;
      }
      if (chunk.requestId === activeStreamRequests.smartTranslate && chunk.partialTranslated) {
        renderSmartTranslateStreaming(chunk);
        return;
      }
      if (chunk.requestId === activeStreamRequests.scenario && (chunk.partialPolishedChinese || chunk.partialTranslated)) {
        renderScenarioStreaming(chunk);
      }
    });
  }
  if (typeof window.linguaFlow.onVoicePackProgress === 'function') {
    window.linguaFlow.onVoicePackProgress(handleVoicePackProgress);
  }
}

function applyPlatformHints() {
  if (dom.quickSpeakButton) {
    dom.quickSpeakButton.title = `朗读译文 (${SHORTCUT_SPEAK})`;
    dom.quickSpeakButton.dataset.idleTitle = dom.quickSpeakButton.title;
  }
  if (dom.smartTranslateSpeakButton) {
    dom.smartTranslateSpeakButton.title = `朗读译文 (${SHORTCUT_SPEAK})`;
    dom.smartTranslateSpeakButton.dataset.idleTitle = dom.smartTranslateSpeakButton.title;
  }
  if (dom.quickCopyButton) {
    dom.quickCopyButton.title = `复制译文 (${SHORTCUT_COPY})`;
  }
  if (dom.smartTranslateCopyButton) {
    dom.smartTranslateCopyButton.title = `复制译文 (${SHORTCUT_COPY})`;
  }
}

async function init() {
  applyPlatformHints();
  bindEvents();
  bindIpcEvents();
  loadSpeechVoices();
  settings = await window.linguaFlow.getSettings();
  await refreshTokenAndVoicePackStats();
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
