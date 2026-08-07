const https = require('https');

const TARGET_LANGUAGE_LABELS = {
  '英文': 'English',
  '韩文': 'Korean',
  '日语': 'Japanese',
  '法语': 'French',
  '德语': 'German'
};

const SCENES = ['工作沟通', '正式邮件', '领导汇报', '日常协作'];

function includesAny(text, words) {
  return words.some((word) => text.includes(word));
}

function detectLanguage(text) {
  if (/[\u4e00-\u9fff]/.test(text)) return '中文';
  if (/[ぁ-んァ-ン]/.test(text)) return '日文';
  if (/[가-힣]/.test(text)) return '韩文';
  if (/[a-zA-Z]/.test(text)) return '英文';
  return '未知';
}

function inferScene(text, selectedScene) {
  if (selectedScene && SCENES.includes(selectedScene)) return selectedScene;
  if (includesAny(text, ['邮件', '附件', '回复', '抄送', '请查收'])) return '正式邮件';
  if (includesAny(text, ['领导', '汇报', '进展', '风险', '总结'])) return '领导汇报';
  if (includesAny(text, ['客户', '验收', '合同', '付款', '订单'])) return '工作沟通';
  return '日常协作';
}

function normalizeTargetLanguage(settings, targetLanguage) {
  return targetLanguage || settings.defaultTargetLanguage || '英文';
}

const QUICK_MOCK_TRANSLATIONS = {
  deadline: {
    '英文': 'What is the deadline for this project?',
    '韩文': '이 프로젝트의 마감일은 언제인가요?',
    '日语': 'このプロジェクトの締切日はいつですか？',
    '法语': 'Quelle est la date limite de ce projet ?',
    '德语': 'Wann ist die Frist für dieses Projekt?'
  },
  acceptanceSchedule: {
    '英文': "If it works for your team, we'd like to move the acceptance review to next Wednesday afternoon.",
    '韩文': '가능하시다면 검수 일정을 다음 주 수요일 오후로 조정하고 싶습니다.',
    '日语': 'ご都合がよろしければ、受け入れ確認の時間を来週水曜日の午後に調整したいです。',
    '法语': "Si cela vous convient, nous aimerions déplacer la revue d'acceptation à mercredi après-midi prochain.",
    '德语': 'Wenn es für Sie passt, würden wir die Abnahmeprüfung gern auf nächsten Mittwoch Nachmittag verschieben.'
  },
  reviewArrival: {
    '英文': 'I will arrive on time for tomorrow’s requirements review meeting.',
    '韩文': '내일 요구사항 검토 회의에 제시간에 도착하겠습니다.',
    '日语': '明日の要件レビュー会議には時間どおりに到着します。',
    '法语': "J'arriverai à l'heure à la réunion de revue des exigences de demain.",
    '德语': 'Ich werde pünktlich zum morgigen Anforderungsreview-Meeting erscheinen.'
  },
  planRisk: {
    '英文': 'Do we need to make some adjustments to this plan?',
    '韩文': '이 방안을 일부 조정할 필요가 있을까요?',
    '日语': 'この案について、いくつか調整する必要がありますか？',
    '法语': 'Devons-nous apporter quelques ajustements à ce plan ?',
    '德语': 'Müssen wir an diesem Plan einige Anpassungen vornehmen?'
  },
  generic: {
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

function pickTranslation(dictionary, key, targetLanguage) {
  const translations = dictionary[key] || dictionary.generic;
  return translations[targetLanguage] || translations['英文'];
}

function inferQuickIntent(text) {
  if (includesAny(text, ['截止日期', '截至日期', 'deadline'])) return 'deadline';
  if (includesAny(text, ['验收时间', '下周三', '方便的话'])) return 'acceptanceSchedule';
  if (includesAny(text, ['需求评审', '评审会议', '按时抵达', '准时到达', '准时参加'])) return 'reviewArrival';
  if (includesAny(text, ['方案', '调整', '风险'])) return 'planRisk';
  return 'generic';
}

function hasTargetScript(text, targetLanguage) {
  if (!text) return false;
  if (targetLanguage === '韩文') return /[가-힣]/.test(text);
  if (targetLanguage === '日语') return /[ぁ-んァ-ン]/.test(text);
  return true;
}

function buildQuickMock(inputText, targetLanguage) {
  const text = inputText.trim();
  const detectedLanguage = detectLanguage(text);
  const translatedText = pickTranslation(QUICK_MOCK_TRANSLATIONS, inferQuickIntent(text), targetLanguage);

  return {
    mode: 'quick_translate',
    inputText: text,
    outputText: translatedText,
    translatedForeign: translatedText,
    targetLanguage,
    detectedLanguage,
    provider: 'Local Mock'
  };
}

function buildScenarioMock(payload, settings) {
  const ideaText = (payload.ideaText || payload.inputText || '').trim();
  const scene = inferScene(ideaText, payload.scene);
  const targetLanguage = normalizeTargetLanguage(settings, payload.targetLanguage);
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
    inputText: ideaText,
    ideaText,
    polishedChinese,
    outputText: translatedForeign,
    translatedForeign,
    scene,
    tone,
    targetLanguage,
    detectedLanguage: detectLanguage(ideaText),
    provider: 'Local Mock'
  };
}

function getPrompt(payload, settings) {
  const targetLanguage = normalizeTargetLanguage(settings, payload.targetLanguage);
  const targetLanguageEnglish = TARGET_LANGUAGE_LABELS[targetLanguage] || targetLanguage;
  const targetInstruction = `translatedForeign 必须完全使用目标语言 ${targetLanguage}（${targetLanguageEnglish}）输出，不要使用英文解释、前缀说明或“Here is...”之类的说明句。`;

  if (payload.mode === 'scenario_talk') {
    return {
      systemPrompt: [
        '你是 LinguaFlow 的场景话术生成引擎。',
        '任务：根据用户中文想法、场景和语气，生成中文润色版和目标外语表达。',
        '必须只返回 JSON，不要 Markdown。',
        'JSON 字段：polishedChinese, translatedForeign, scene, tone, detectedLanguage。',
        '中文润色版要更清楚、更得体；外语表达要自然可直接复制使用。',
        targetInstruction
      ].join('\n'),
      userPrompt: JSON.stringify({
        ideaText: payload.ideaText || payload.inputText,
        scene: payload.scene || '',
        tone: payload.tone || settings.defaultTone,
        targetLanguage,
        targetLanguageEnglish
      })
    };
  }

  return {
    systemPrompt: [
      '你是 LinguaFlow 的即刻译引擎。',
      '任务：把用户输入文本翻译成目标语言，保持准确、自然、简洁。',
      '必须只返回 JSON，不要 Markdown。',
      'JSON 字段：translatedForeign, detectedLanguage。',
      targetInstruction
    ].join('\n'),
    userPrompt: JSON.stringify({
      inputText: payload.inputText,
      targetLanguage,
      targetLanguageEnglish
    })
  };
}

function requestJson(urlString, options, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const req = https.request({
      method: options.method || 'POST',
      hostname: url.hostname,
      path: `${url.pathname}${url.search}`,
      headers: options.headers || {}
    }, (res) => {
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`AI 服务返回错误：${res.statusCode} ${raw.slice(0, 160)}`));
          return;
        }
        try {
          resolve(JSON.parse(raw));
        } catch (_error) {
          reject(new Error('AI 服务返回了无法解析的 JSON。'));
        }
      });
    });

    req.setTimeout(20000, () => {
      req.destroy(new Error('AI 服务连接超时。'));
    });
    req.on('error', (error) => reject(new Error(`AI 服务连接失败：${error.message}`)));
    req.write(body);
    req.end();
  });
}

function parseJsonObject(text) {
  const trimmed = text.trim();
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

async function generateWithProvider(payload, settings) {
  const provider = settings.provider;
  const key = settings.apiKey || settings.deepseekKey || settings.openaiKey;
  const endpoint = (settings.endpoint || settings.deepseekEndpoint || settings.openaiEndpoint || '').replace(/\/$/, '');
  const model = settings.modelName || settings.deepseekModel || settings.openaiModel;

  if (!key || !endpoint || !model) {
    throw new Error('请先在设置中补全模型供应商、模型名称、API Key 和接口地址。');
  }

  const prompt = getPrompt(payload, settings);
  const data = await requestJson(`${endpoint}/chat/completions`, {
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
    stream: false
  }));

  const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!content) throw new Error('AI 服务没有返回可用内容。');

  const parsed = parseJsonObject(content);
  const targetLanguage = normalizeTargetLanguage(settings, payload.targetLanguage);
  const translatedForeign = String(parsed.translatedForeign || '').trim();

  if (!hasTargetScript(translatedForeign, targetLanguage)) {
    throw new Error(`AI 返回内容不是${targetLanguage}，请重新生成。`);
  }

  if (payload.mode === 'scenario_talk') {
    return {
      mode: 'scenario_talk',
      inputText: payload.ideaText || payload.inputText,
      ideaText: payload.ideaText || payload.inputText,
      polishedChinese: parsed.polishedChinese || '',
      outputText: translatedForeign,
      translatedForeign,
      scene: parsed.scene || payload.scene || '',
      tone: parsed.tone || payload.tone || settings.defaultTone,
      targetLanguage,
      detectedLanguage: parsed.detectedLanguage || detectLanguage(payload.ideaText || payload.inputText),
      provider
    };
  }

  return {
    mode: payload.mode || 'quick_translate',
    inputText: payload.inputText,
    outputText: translatedForeign,
    translatedForeign,
    targetLanguage,
    detectedLanguage: parsed.detectedLanguage || detectLanguage(payload.inputText),
    provider
  };
}

async function generate(payload, settings) {
  const mode = payload.mode || 'quick_translate';
  const targetLanguage = normalizeTargetLanguage(settings, payload.targetLanguage);
  const inputText = (payload.inputText || payload.ideaText || '').trim();

  if (!inputText) {
    throw new Error('请输入或选中需要处理的文本。');
  }

  if (settings.provider && settings.provider !== 'mock') {
    try {
      return await generateWithProvider({ ...payload, mode, inputText }, settings);
    } catch (error) {
      if (!payload.allowMockFallback) throw error;
    }
  }

  if (mode === 'scenario_talk') {
    return buildScenarioMock({ ...payload, inputText, targetLanguage }, settings);
  }

  return buildQuickMock(inputText, targetLanguage);
}

module.exports = {
  generate,
  buildQuickMock,
  buildScenarioMock,
  detectLanguage
};
