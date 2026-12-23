const http = require('http');
const https = require('https');
const dictionary = require('./dictionary');

const TARGET_LANGUAGE_LABELS = {
  '中文': 'Simplified Chinese',
  '英文': 'English',
  '韩文': 'Korean',
  '日语': 'Japanese',
  '法语': 'French',
  '德语': 'German'
};

const FOREIGN_TARGET_LANGUAGES = ['英文', '韩文', '日语', '法语', '德语'];

const SCENES = ['工作沟通', '正式邮件', '领导汇报', '日常协作'];

function includesAny(text, words) {
  const lower = String(text || '').toLowerCase();
  return words.some((word) => lower.includes(String(word).toLowerCase()));
}

function detectLanguage(text) {
  const value = String(text || '').trim();
  if (!value) return '未知';
  if (/[ぁ-んァ-ン]/.test(value)) return '日语';
  if (/[가-힣]/.test(value)) return '韩文';

  const chineseMatches = value.match(/[\u4e00-\u9fff]/g) || [];
  const latinMatches = value.match(/[a-zA-Z\u00C0-\u024F]/g) || [];

  if (chineseMatches.length > 0 && latinMatches.length === 0) {
    return '中文';
  }
  if (chineseMatches.length > 0 && latinMatches.length > 0) {
    if (chineseMatches.length * 3 >= latinMatches.length) {
      return '中文';
    }
  }

  if (/[äöüßÄÖÜ]/.test(value)) return '德语';
  if (/[éèêëàâùûçîïôœæÉÈÊËÀÂÙÛÇÎÏÔŒÆ]/.test(value)) return '法语';
  if (latinMatches.length > 0) return '英文';
  if (chineseMatches.length > 0) return '中文';
  return '未知';
}

function isNonTranslatableInput(text) {
  const value = String(text || '').trim();
  if (!value) return false;
  if (/^https?:\/\/\S+$/i.test(value)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
  if (/^[\d\s.,:;!?@#$%^&*()_+\-=[\]{}|\\/<>~`'"]+$/.test(value)) return true;
  return false;
}

function isWordLookup(text, detectedLanguage, targetLanguage) {
  const value = String(text || '').trim();
  if (!value || targetLanguage !== '中文') return false;
  if (!detectedLanguage || detectedLanguage === '中文' || detectedLanguage === '未知') return false;
  if (/[\r\n]/.test(value)) return false;
  if (/[.?!。？！；;:,，]/.test(value)) return false;

  if (detectedLanguage === '日语' || detectedLanguage === '韩文') {
    return value.length <= 10 && value.split(/\s+/).length <= 2;
  }

  const words = value.split(/\s+/).filter(Boolean);
  return words.length >= 1 && words.length <= 3 && value.length <= 32 && /[a-zA-Z\u00C0-\u024F]/.test(value);
}

function inferScene(text, selectedScene) {
  if (selectedScene && SCENES.includes(selectedScene)) return selectedScene;
  if (includesAny(text, ['邮件', '附件', '回复', '抄送', '请查收'])) return '正式邮件';
  if (includesAny(text, ['领导', '汇报', '进展', '风险', '总结'])) return '领导汇报';
  if (includesAny(text, ['客户', '验收', '合同', '付款', '订单'])) return '工作沟通';
  return '日常协作';
}

function normalizeForeignTargetLanguage(settings, targetLanguage) {
  if (targetLanguage && FOREIGN_TARGET_LANGUAGES.includes(targetLanguage)) {
    return targetLanguage;
  }
  if (settings && FOREIGN_TARGET_LANGUAGES.includes(settings.defaultTargetLanguage)) {
    return settings.defaultTargetLanguage;
  }
  return '英文';
}

function normalizeTargetLanguage(settings, targetLanguage) {
  if (targetLanguage && TARGET_LANGUAGE_LABELS[targetLanguage]) {
    return targetLanguage;
  }
  return normalizeForeignTargetLanguage(settings);
}

function resolveTargetLanguage(inputText, payload = {}, settings = {}) {
  const mode = payload.mode || 'quick_translate';
  if (mode === 'scenario_talk') {
    return normalizeForeignTargetLanguage(settings, payload.targetLanguage);
  }

  const hasExplicitAuto = typeof payload.autoBidirectional === 'boolean';
  const useAuto = hasExplicitAuto
    ? payload.autoBidirectional
    : (payload.targetLanguage === 'auto'
      ? true
      : (payload.targetLanguage && TARGET_LANGUAGE_LABELS[payload.targetLanguage]
        ? false
        : settings.autoBidirectional !== false));

  if (!useAuto) {
    if (payload.targetLanguage && TARGET_LANGUAGE_LABELS[payload.targetLanguage]) {
      return payload.targetLanguage;
    }
    if (settings.manualTargetLanguage && TARGET_LANGUAGE_LABELS[settings.manualTargetLanguage]) {
      return settings.manualTargetLanguage;
    }
    return normalizeForeignTargetLanguage(settings);
  }

  const detectedLanguage = detectLanguage(inputText);
  const defaultForeign = normalizeForeignTargetLanguage(settings);
  if (detectedLanguage === '中文' || detectedLanguage === '未知') {
    return defaultForeign;
  }
  return '中文';
}

const QUICK_MOCK_TRANSLATIONS = {
  trace: {
    '中文': '追踪；痕迹',
    '英文': 'Trace',
    '韩文': '추적; 흔적',
    '日语': 'トレース；痕跡',
    '法语': 'Tracer ; trace',
    '德语': 'Nachverfolgen; Spur'
  },
  greeting: {
    '中文': '你好',
    '英文': 'Hello',
    '韩文': '안녕하세요',
    '日语': 'こんにちは',
    '法语': 'Bonjour',
    '德语': 'Hallo'
  },
  deadlineWord: {
    '中文': '截止日期；最后期限',
    '英文': 'Deadline',
    '韩文': '마감일',
    '日语': '締切日',
    '法语': 'Date limite',
    '德语': 'Frist'
  },
  deadline: {
    '中文': '这个项目的截止日期是什么时候？',
    '英文': 'What is the deadline for this project?',
    '韩文': '이 프로젝트의 마감일은 언제인가요?',
    '日语': 'このプロジェクトの締切日はいつですか？',
    '法语': 'Quelle est la date limite de ce projet ?',
    '德语': 'Wann ist die Frist für dieses Projekt?'
  },
  acceptanceSchedule: {
    '中文': '如果你们团队方便的话，我们希望把验收时间调整到下周三下午。',
    '英文': "If it works for your team, we'd like to move the acceptance review to next Wednesday afternoon.",
    '韩文': '가능하시다면 검수 일정을 다음 주 수요일 오후로 조정하고 싶습니다.',
    '日语': 'ご都合がよろしければ、受け入れ確認の時間を来週水曜日の午後に調整したいです。',
    '法语': "Si cela vous convient, nous aimerions déplacer la revue d'acceptation à mercredi après-midi prochain.",
    '德语': 'Wenn es für Sie passt, würden wir die Abnahmeprüfung gern auf nächsten Mittwoch Nachmittag verschieben.'
  },
  reviewArrival: {
    '中文': '我会准时参加明天的需求评审会议。',
    '英文': 'I will arrive on time for tomorrow’s requirements review meeting.',
    '韩文': '내일 요구사항 검토 회의에 제시간에 도착하겠습니다.',
    '日语': '明日の要件レビュー会議には時間どおりに到着します。',
    '法语': "J'arriverai à l'heure à la réunion de revue des exigences de demain.",
    '德语': 'Ich werde pünktlich zum morgigen Anforderungsreview-Meeting erscheinen.'
  },
  planRisk: {
    '中文': '我们需要对这个方案做一些调整吗？',
    '英文': 'Do we need to make some adjustments to this plan?',
    '韩文': '이 방안을 일부 조정할 필요가 있을까요?',
    '日语': 'この案について、いくつか調整する必要がありますか？',
    '法语': 'Devons-nous apporter quelques ajustements à ce plan ?',
    '德语': 'Müssen wir an diesem Plan einige Anpassungen vornehmen?'
  },
  generic: {
    '中文': '我想更清晰、自然地表达这段内容。',
    '英文': 'I would like to express this more clearly and naturally.',
    '韩文': '이 내용을 더 명확하고 자연스럽게 표현하고 싶습니다.',
    '日语': 'この内容をより明確で自然に表現したいです。',
    '法语': "J'aimerais exprimer cela de manière plus claire et naturelle.",
    '德语': 'Ich möchte dies klarer und natürlicher ausdrücken.'
  }
};

const SCENARIO_MOCK_TRANSLATIONS = {
  generic: {
    '英文': 'I would like to express this idea in a clearer and more appropriate way.',
    '韩文': '이 생각을 더 명확하고 적절하게 표현하고 싶습니다.',
    '日语': 'この考えをより明確で適切に表現したいです。',
    '法语': "J'aimerais exprimer cette idée de manière plus claire et appropriée.",
    '德语': 'Ich möchte diese Idee klarer und angemessener ausdrücken.'
  },
  acceptanceSchedule: {
    '英文': "If it works for your team, we'd like to move the acceptance review to next Wednesday afternoon so we have two extra days to address any potential issues.",
    '韩文': '가능하시다면 검수 일정을 다음 주 수요일 오후로 조정하고 싶습니다. 그러면 잠재적인 문제를 처리할 수 있는 이틀의 시간을 더 확보할 수 있습니다.',
    '日语': 'ご都合がよろしければ、受け入れ確認の時間を来週水曜日の午後に調整したいです。そうすれば、潜在的な問題に対応するための時間を2日確保できます。',
    '法语': "Si cela vous convient, nous aimerions déplacer la revue d'acceptation à mercredi après-midi prochain afin de disposer de deux jours supplémentaires pour traiter les éventuels problèmes.",
    '德语': 'Wenn es für Sie passt, würden wir die Abnahmeprüfung gern auf nächsten Mittwoch Nachmittag verschieben, damit wir zwei zusätzliche Tage zur Klärung möglicher Probleme haben.'
  },
  planRisk: {
    '英文': 'Do we need to further assess the risks of this plan and consider making some adjustments?',
    '韩文': '이 방안의 리스크를 추가로 검토하고 일부 조정을 고려할 필요가 있을까요?',
    '日语': 'この案のリスクをさらに評価し、いくつか調整を検討する必要がありますか？',
    '法语': 'Devons-nous évaluer plus en détail les risques de ce plan et envisager quelques ajustements ?',
    '德语': 'Sollten wir die Risiken dieses Plans genauer bewerten und einige Anpassungen in Betracht ziehen?'
  },
  progressRisk: {
    '英文': 'The overall progress is under control, but there are two risks we should align on in advance.',
    '韩文': '전체 진행 상황은 통제 가능한 상태이지만, 사전에 조율해야 할 리스크가 두 가지 있습니다.',
    '日语': '全体の進捗は管理できていますが、事前に認識を合わせておくべきリスクが2つあります。',
    '法语': "L'avancement global est sous contrôle, mais deux risques doivent être alignés en amont.",
    '德语': 'Der Gesamtfortschritt ist unter Kontrolle, aber es gibt zwei Risiken, die wir vorab abstimmen sollten.'
  },
  prioritySprint: {
    '英文': 'We should align on the priority first before deciding whether to include this in the current sprint.',
    '韩文': '먼저 우선순위를 맞춘 뒤, 이 요구사항을 이번 스프린트에 포함할지 결정하는 것이 좋겠습니다.',
    '日语': 'まず優先順位をすり合わせたうえで、この要件を今回のスプリントに含めるかを決めるべきです。',
    '法语': "Nous devrions d'abord nous aligner sur la priorité avant de décider si cette demande doit être incluse dans le sprint actuel.",
    '德语': 'Wir sollten zuerst die Priorität abstimmen, bevor wir entscheiden, ob diese Anforderung in den aktuellen Sprint aufgenommen wird.'
  }
};

function pickTranslation(dict, key, targetLanguage) {
  const translations = dict[key] || dict.generic;
  return translations[targetLanguage] || translations['英文'];
}

function inferQuickIntent(text) {
  const trimmed = String(text || '').trim().toLowerCase();
  if (trimmed === 'trace' || includesAny(trimmed, ['trace'])) return 'trace';
  if (/^(hello|hi|hey)[!.\s]*$/.test(trimmed)) return 'greeting';
  if (/^deadline$/.test(trimmed)) return 'deadlineWord';
  if (includesAny(trimmed, ['截止日期', '截至日期', 'deadline', '마감일', '締切日', 'date limite', 'frist'])) return 'deadline';
  if (includesAny(trimmed, ['验收时间', '下周三', '方便的话', 'acceptance review', '검수 일정', '受け入れ確認'])) return 'acceptanceSchedule';
  if (includesAny(trimmed, ['需求评审', '评审会议', '按时抵达', '准时到达', '准时参加', 'requirements review'])) return 'reviewArrival';
  if (includesAny(trimmed, ['方案', '调整', '风险', 'adjustments', 'this plan'])) return 'planRisk';
  return 'generic';
}

function hasTargetScript(text, targetLanguage) {
  if (!text) return false;
  if (targetLanguage === '中文') return /[\u4e00-\u9fff]/.test(text);
  if (targetLanguage === '韩文') return /[가-힣]/.test(text);
  if (targetLanguage === '日语') return /[ぁ-んァ-ン]/.test(text);
  return true;
}

function normalizeDefinitions(definitions) {
  if (!Array.isArray(definitions)) return [];
  return definitions
    .map((entry) => ({
      pos: String((entry && entry.pos) || '').trim(),
      meaning: String((entry && entry.meaning) || '').trim()
    }))
    .filter((entry) => entry.meaning)
    .slice(0, 3);
}

function normalizeExample(example) {
  if (!example || typeof example !== 'object') return null;
  const source = String(example.source || '').trim();
  const target = String(example.target || '').trim();
  if (!source && !target) return null;
  return { source, target };
}

function buildDictionaryResult(inputText, dictHit, mode, detectedLanguage) {
  const phoneticUs = dictHit.phoneticUs || '';
  const phoneticUk = dictHit.phoneticUk || phoneticUs;
  return {
    mode: mode || 'quick_translate',
    entryType: 'word',
    inputText,
    outputText: dictHit.translatedForeign,
    translatedForeign: dictHit.translatedForeign,
    phonetic: phoneticUs || phoneticUk,
    phoneticUs,
    phoneticUk,
    definitions: dictHit.definitions || [],
    example: dictHit.example || null,
    targetLanguage: '中文',
    detectedLanguage: detectedLanguage || '英文',
    provider: dictHit.fromExternal ? '扩展词典（0 Token）' : '本地词典（0 Token）',
    tokenSaved: true,
    tokenSource: 'local_dict',
    isFallback: false,
    fallbackReason: ''
  };
}

function buildQuickMock(inputText, targetLanguage, settings = {}, extra = {}) {
  const text = String(inputText || '').trim();
  const detectedLanguage = detectLanguage(text);
  const resolvedTarget = (!targetLanguage || targetLanguage === 'auto')
    ? resolveTargetLanguage(text, { mode: 'quick_translate', autoBidirectional: true }, settings)
    : normalizeTargetLanguage(settings, targetLanguage);
  const wordLookup = isWordLookup(text, detectedLanguage, resolvedTarget);
  const dictHit = wordLookup ? dictionary.lookupWord(text) : null;

  if (dictHit && !extra.isFallback) {
    return {
      ...buildDictionaryResult(text, dictHit, 'quick_translate', detectedLanguage),
      provider: 'Local Mock'
    };
  }

  const intent = inferQuickIntent(text);
  const translatedText = dictHit
    ? dictHit.translatedForeign
    : pickTranslation(QUICK_MOCK_TRANSLATIONS, intent, resolvedTarget);

  return {
    mode: 'quick_translate',
    entryType: wordLookup && dictHit ? 'word' : 'sentence',
    inputText: text,
    outputText: translatedText,
    translatedForeign: translatedText,
    phonetic: dictHit ? (dictHit.phoneticUs || dictHit.phoneticUk) : '',
    phoneticUs: dictHit ? dictHit.phoneticUs : '',
    phoneticUk: dictHit ? dictHit.phoneticUk : '',
    definitions: dictHit ? dictHit.definitions : [],
    example: dictHit ? dictHit.example : null,
    targetLanguage: resolvedTarget,
    detectedLanguage,
    provider: 'Local Mock',
    tokenSaved: !extra.isFallback,
    tokenSource: extra.isFallback ? 'fallback_mock' : 'mock',
    isFallback: Boolean(extra.isFallback),
    fallbackReason: extra.fallbackReason || ''
  };
}

function buildScenarioMock(payload, settings, extra = {}) {
  const ideaText = (payload.ideaText || payload.inputText || '').trim();
  const scene = inferScene(ideaText, payload.scene);
  const targetLanguage = normalizeForeignTargetLanguage(settings, payload.targetLanguage);
  const tone = payload.tone || settings.defaultTone || '自然得体';

  let polishedChinese = '关于这个想法，我想更清楚、得体地表达出来。';
  let translatedForeign = pickTranslation(SCENARIO_MOCK_TRANSLATIONS, 'generic', targetLanguage);

  if (includesAny(ideaText, ['验收时间', '下周三', '客户', '调整'])) {
    polishedChinese = '如果你们方便的话，我们希望把验收时间调整到下周三下午，这样可以留出两天处理潜在问题。';
    translatedForeign = pickTranslation(SCENARIO_MOCK_TRANSLATIONS, 'acceptanceSchedule', targetLanguage);
  } else if (includesAny(ideaText, ['方案', '调整', '风险'])) {
    polishedChinese = '关于这个方案，我们是否需要进一步评估风险点，并考虑做一些调整？';
    translatedForeign = pickTranslation(SCENARIO_MOCK_TRANSLATIONS, 'planRisk', targetLanguage);
  } else if (includesAny(ideaText, ['进度', '汇报', '领导'])) {
    polishedChinese = '目前整体进度是可控的，但有两个风险点需要提前同步。';
    translatedForeign = pickTranslation(SCENARIO_MOCK_TRANSLATIONS, 'progressRisk', targetLanguage);
  } else if (includesAny(ideaText, ['优先级', '迭代'])) {
    polishedChinese = '我们需要先对齐优先级，再决定是否把这个需求放进本轮迭代。';
    translatedForeign = pickTranslation(SCENARIO_MOCK_TRANSLATIONS, 'prioritySprint', targetLanguage);
  }

  return {
    mode: 'scenario_talk',
    entryType: 'scenario',
    inputText: ideaText,
    ideaText,
    polishedChinese,
    outputText: translatedForeign,
    translatedForeign,
    scene,
    tone,
    targetLanguage,
    detectedLanguage: detectLanguage(ideaText),
    provider: 'Local Mock',
    tokenSaved: !extra.isFallback,
    tokenSource: extra.isFallback ? 'fallback_mock' : 'mock',
    isFallback: Boolean(extra.isFallback),
    fallbackReason: extra.fallbackReason || ''
  };
}

function getPrompt(payload, settings) {
  const inputText = (payload.inputText || payload.ideaText || '').trim();
  const targetLanguage = resolveTargetLanguage(inputText, payload, settings);
  const targetLanguageEnglish = TARGET_LANGUAGE_LABELS[targetLanguage] || targetLanguage;
  const detectedLanguage = detectLanguage(inputText);
  const wordLookup = payload.mode !== 'scenario_talk' && isWordLookup(inputText, detectedLanguage, targetLanguage);

  if (payload.mode === 'scenario_talk') {
    const scene = inferScene(inputText, payload.scene);
    const tone = payload.tone || settings.defaultTone || '自然得体';
    const accentHint = (targetLanguage === '英文' && settings && settings.englishAccent === 'en-GB')
      ? 'British English'
      : targetLanguageEnglish;
    return {
      wordLookup: false,
      maxTokens: 380,
      systemPrompt: `职场话术助手。将中文想法润色为得体中文并译为自然${accentHint}，仅返回JSON(无Markdown)，按顺序：{"polishedChinese":"...","translatedForeign":"..."}`,
      userPrompt: `场景:${scene} 语气:${tone}\n${inputText}`
    };
  }

  if (wordLookup) {
    return {
      wordLookup: true,
      maxTokens: 340,
      systemPrompt: '外语查词。仅返回JSON(无Markdown)，按顺序：{"translatedForeign":"简体中文核心释义(多义用；分隔)","phoneticUs":"美式音标","phoneticUk":"英式音标","definitions":[{"pos":"词性","meaning":"简明中文"}],"example":{"source":"简短职场原语例句","target":"简体中文译文"}}',
      userPrompt: inputText
    };
  }

  const maxTokens = Math.min(640, Math.max(220, inputText.length * 3));
  if (targetLanguage === '中文') {
    return {
      wordLookup: false,
      maxTokens,
      systemPrompt: '精准自然地译为简体中文。仅返回JSON(无Markdown)：{"translatedForeign":"译文"}',
      userPrompt: inputText
    };
  }

  const accentTarget = (targetLanguage === '英文' && settings && settings.englishAccent === 'en-GB')
    ? 'British English'
    : targetLanguageEnglish;

  return {
    wordLookup: false,
    maxTokens,
    systemPrompt: `Translate accurately and naturally into ${accentTarget} only. Return JSON only (no Markdown): {"translatedForeign":"..."}`,
    userPrompt: inputText
  };
}

function extractPartialJsonString(raw, key) {
  const text = String(raw || '');
  const pattern = new RegExp(`"${key}"\\s*:\\s*"`);
  const match = pattern.exec(text);
  if (!match) return '';

  let i = match.index + match[0].length;
  let out = '';
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"') break;
    if (ch === '\\') {
      if (i + 1 >= text.length) break;
      const next = text[i + 1];
      if (next === '"') { out += '"'; i += 2; continue; }
      if (next === '\\') { out += '\\'; i += 2; continue; }
      if (next === '/') { out += '/'; i += 2; continue; }
      if (next === 'n') { out += '\n'; i += 2; continue; }
      if (next === 'r') { out += '\r'; i += 2; continue; }
      if (next === 't') { out += '\t'; i += 2; continue; }
      if (next === 'u') {
        if (i + 6 > text.length) break;
        const hex = text.slice(i + 2, i + 6);
        if (/^[0-9a-fA-F]{4}$/.test(hex)) {
          out += String.fromCharCode(parseInt(hex, 16));
          i += 6;
          continue;
        }
      }
      out += next;
      i += 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function requestChatCompletion(urlString, options, body, onContentDelta) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const client = url.protocol === 'http:' ? http : https;
    const req = client.request({
      method: options.method || 'POST',
      hostname: url.hostname,
      port: url.port || undefined,
      path: `${url.pathname}${url.search}`,
      headers: options.headers || {}
    }, (res) => {
      const contentType = String(res.headers['content-type'] || '').toLowerCase();
      const expectsStream = Boolean(onContentDelta);
      let raw = '';
      let sseBuffer = '';
      let streamedContent = '';
      let isSse = contentType.includes('text/event-stream');

      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          raw += chunk;
          return;
        }

        if (expectsStream && !isSse && !raw && chunk.trimStart().startsWith('data:')) {
          isSse = true;
        }

        if (isSse) {
          sseBuffer += chunk;
          const lines = sseBuffer.split(/\r?\n/);
          sseBuffer = lines.pop() || '';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data:')) continue;
            const payloadText = trimmed.slice(5).trim();
            if (!payloadText || payloadText === '[DONE]') continue;
            try {
              const packet = JSON.parse(payloadText);
              const choice = packet && packet.choices && packet.choices[0];
              const delta = choice && (
                (choice.delta && choice.delta.content)
                || (choice.message && choice.message.content)
                || ''
              );
              if (delta) {
                streamedContent += delta;
                if (onContentDelta) onContentDelta(streamedContent);
              }
            } catch (_error) {
              // Ignore incomplete or keepalive SSE frames.
            }
          }
          return;
        }

        raw += chunk;
      });

      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`AI 服务返回错误：${res.statusCode} ${raw.slice(0, 160)}`));
          return;
        }

        if (isSse) {
          const tail = sseBuffer.trim();
          if (tail && tail.startsWith('data:')) {
            const payloadText = tail.slice(5).trim();
            if (payloadText && payloadText !== '[DONE]') {
              try {
                const packet = JSON.parse(payloadText);
                const choice = packet && packet.choices && packet.choices[0];
                const delta = choice && ((choice.delta && choice.delta.content) || (choice.message && choice.message.content) || '');
                if (delta) {
                  streamedContent += delta;
                  if (onContentDelta) onContentDelta(streamedContent);
                }
              } catch (_error) {
                // Ignore trailing non-JSON SSE line.
              }
            }
          }
          if (!streamedContent) {
            reject(new Error('AI 服务没有返回可用流式内容。'));
            return;
          }
          resolve(streamedContent);
          return;
        }

        try {
          const data = JSON.parse(raw);
          const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
          if (!content) {
            reject(new Error('AI 服务没有返回可用内容。'));
            return;
          }
          if (onContentDelta) onContentDelta(content);
          resolve(content);
        } catch (_error) {
          reject(new Error('AI 服务返回了无法解析的 JSON。'));
        }
      });
    });

    req.setTimeout(25000, () => {
      req.destroy(new Error('AI 服务连接超时。'));
    });
    req.on('error', (error) => reject(new Error(`AI 服务连接失败：${error.message}`)));
    req.write(body);
    req.end();
  });
}

function parseJsonObject(text) {
  const trimmed = String(text || '').trim();
  try {
    return JSON.parse(trimmed);
  } catch (_error) {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw _error;
  }
}

function normalizeDetectedLanguage(raw, fallbackText) {
  const value = String(raw || '').trim();
  const lower = value.toLowerCase();
  if (!value) return detectLanguage(fallbackText);
  if (['中文', '汉语', '简体中文', '繁体中文', 'chinese', 'zh', 'zh-cn', 'zh-tw', 'simplified chinese'].includes(lower)) return '中文';
  if (['英文', '英语', 'english', 'en', 'en-us', 'en-gb'].includes(lower)) return '英文';
  if (['日语', '日文', 'japanese', 'ja', 'jp'].includes(lower)) return '日语';
  if (['韩文', '韩语', 'korean', 'ko', 'kr'].includes(lower)) return '韩文';
  if (['法语', '法文', 'french', 'fr'].includes(lower)) return '法语';
  if (['德语', '德文', 'german', 'de'].includes(lower)) return '德语';
  return value;
}

async function generateWithProvider(payload, settings, options = {}) {
  const provider = settings.provider;
  const key = settings.apiKey || settings.deepseekKey || settings.openaiKey;
  const endpoint = (settings.endpoint || settings.deepseekEndpoint || settings.openaiEndpoint || '').replace(/\/$/, '');
  const model = settings.modelName || settings.deepseekModel || settings.openaiModel;

  if (!key || !endpoint || !model) {
    throw new Error('请先在设置中补全模型供应商、模型名称、API Key 和接口地址。');
  }

  const inputText = (payload.inputText || payload.ideaText || '').trim();
  const targetLanguage = resolveTargetLanguage(inputText, payload, settings);
  const resolvedPayload = {
    ...payload,
    inputText,
    targetLanguage,
    autoBidirectional: false
  };
  const prompt = getPrompt(resolvedPayload, settings);
  const useStream = typeof options.onStream === 'function';
  let lastEmittedTranslated = '';
  let lastEmittedPolished = '';

  const content = await requestChatCompletion(`${endpoint}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    }
  }, JSON.stringify({
    model,
    messages: [
      { role: 'system', content: prompt.systemPrompt },
      { role: 'user', content: prompt.userPrompt }
    ],
    temperature: 0.25,
    max_tokens: prompt.maxTokens,
    stream: useStream
  }), useStream ? (rawContent) => {
    const partialTranslated = extractPartialJsonString(rawContent, 'translatedForeign');
    const partialPolishedChinese = payload.mode === 'scenario_talk'
      ? extractPartialJsonString(rawContent, 'polishedChinese')
      : '';
    if (partialTranslated !== lastEmittedTranslated || partialPolishedChinese !== lastEmittedPolished) {
      lastEmittedTranslated = partialTranslated;
      lastEmittedPolished = partialPolishedChinese;
      options.onStream({
        mode: payload.mode || 'quick_translate',
        targetLanguage,
        partialTranslated,
        partialPolishedChinese
      });
    }
  } : null);

  const parsed = parseJsonObject(content);
  const translatedForeign = String(parsed.translatedForeign || '').trim();

  if (!hasTargetScript(translatedForeign, targetLanguage)) {
    throw new Error(`AI 返回内容不是${targetLanguage}，请重新生成。`);
  }

  const detectedLanguage = normalizeDetectedLanguage(parsed.detectedLanguage, payload.ideaText || inputText);

  if (payload.mode === 'scenario_talk') {
    const scene = parsed.scene || inferScene(inputText, payload.scene);
    const tone = parsed.tone || payload.tone || settings.defaultTone;
    return {
      mode: 'scenario_talk',
      entryType: 'scenario',
      inputText: payload.ideaText || inputText,
      ideaText: payload.ideaText || inputText,
      polishedChinese: String(parsed.polishedChinese || '').trim(),
      outputText: translatedForeign,
      translatedForeign,
      scene,
      tone,
      targetLanguage,
      detectedLanguage,
      provider,
      tokenSaved: false,
      tokenSource: 'ai',
      isFallback: false,
      fallbackReason: ''
    };
  }

  const phoneticUs = prompt.wordLookup ? String(parsed.phoneticUs || parsed.phonetic || '').trim() : '';
  const phoneticUk = prompt.wordLookup ? String(parsed.phoneticUk || parsed.phonetic || phoneticUs).trim() : '';
  const phonetic = phoneticUs || phoneticUk;
  const definitions = prompt.wordLookup ? normalizeDefinitions(parsed.definitions) : [];
  const example = prompt.wordLookup ? normalizeExample(parsed.example) : null;
  const isWordResult = Boolean(prompt.wordLookup && (phonetic || definitions.length || example));

  return {
    mode: payload.mode || 'quick_translate',
    entryType: isWordResult ? 'word' : 'sentence',
    inputText,
    outputText: translatedForeign,
    translatedForeign,
    phonetic,
    phoneticUs,
    phoneticUk,
    definitions,
    example,
    targetLanguage,
    detectedLanguage,
    provider,
    tokenSaved: false,
    tokenSource: 'ai',
    isFallback: false,
    fallbackReason: ''
  };
}

async function generate(payload, settings, options = {}) {
  const mode = payload.mode || 'quick_translate';
  const inputText = (payload.inputText || payload.ideaText || '').trim();

  if (!inputText) {
    throw new Error('请输入或选中需要处理的文本。');
  }

  const targetLanguage = resolveTargetLanguage(inputText, { ...payload, mode }, settings);
  const detectedLanguage = detectLanguage(inputText);
  const preferOffline = settings.preferOfflineCache !== false;
  const forceRefresh = Boolean(payload.forceRefresh);
  const scene = mode === 'scenario_talk' ? inferScene(inputText, payload.scene) : '';
  const tone = mode === 'scenario_talk' ? (payload.tone || settings.defaultTone || '自然得体') : '';

  // Layer 1 (0 Token): Skip non-translatable inputs (pure numbers, URLs, emails, symbols)
  if (mode !== 'scenario_talk' && !forceRefresh && preferOffline && isNonTranslatableInput(inputText)) {
    return {
      mode,
      entryType: 'sentence',
      inputText,
      outputText: inputText,
      translatedForeign: inputText,
      targetLanguage,
      detectedLanguage: '未知',
      provider: '免翻译（0 Token）',
      tokenSaved: true,
      tokenSource: 'direct_skip',
      isFallback: false,
      fallbackReason: ''
    };
  }

  // Layer 2 (0 Token): Built-in + external offline dictionary for English words/short phrases -> Chinese
  if (
    mode !== 'scenario_talk'
    && !forceRefresh
    && preferOffline
    && targetLanguage === '中文'
    && isWordLookup(inputText, detectedLanguage, targetLanguage)
  ) {
    const dictHit = dictionary.lookupWord(inputText);
    if (dictHit) {
      return buildDictionaryResult(inputText, dictHit, mode, detectedLanguage);
    }
  }

  // Layer 3 (0 Token): Persistent local translation/scenario cache
  const cache = options.cache;
  const cacheKey = (cache && typeof cache.buildKey === 'function')
    ? cache.buildKey({ mode, inputText, targetLanguage, scene, tone })
    : '';
  if (cache && cacheKey && !forceRefresh && preferOffline) {
    const cached = cache.get(cacheKey);
    if (cached) {
      return {
        ...cached,
        mode,
        inputText,
        ideaText: mode === 'scenario_talk' ? inputText : (cached.ideaText || ''),
        provider: '本地缓存（0 Token）',
        fromCache: true,
        tokenSaved: true,
        tokenSource: 'local_cache',
        isFallback: false,
        fallbackReason: ''
      };
    }
  }

  // Layer 4: Remote AI provider (with compressed prompt & max_tokens cap)
  let fallbackReason = '';
  if (settings.provider && settings.provider !== 'mock') {
    try {
      const aiResult = await generateWithProvider({
        ...payload,
        mode,
        inputText,
        targetLanguage,
        autoBidirectional: false
      }, settings, options);
      if (cache && cacheKey && !aiResult.isFallback) {
        cache.set(cacheKey, aiResult);
      }
      return aiResult;
    } catch (error) {
      if (!payload.allowMockFallback) throw error;
      fallbackReason = (error && error.message) ? error.message : 'AI 服务调用失败';
    }
  }

  const fallbackMeta = {
    isFallback: Boolean(fallbackReason),
    fallbackReason
  };

  if (mode === 'scenario_talk') {
    return buildScenarioMock({ ...payload, inputText, targetLanguage }, settings, fallbackMeta);
  }

  return buildQuickMock(inputText, targetLanguage, settings, fallbackMeta);
}

module.exports = {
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
};
