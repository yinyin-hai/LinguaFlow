const assert = require('assert');
const { buildQuickMock, buildScenarioMock, detectLanguage } = require('../src/translator');

const settings = {
  provider: 'mock',
  defaultTargetLanguage: '英文',
  defaultTone: '自然得体'
};

const quick = buildQuickMock('如果你们方便的话，我们希望把验收时间调整到下周三下午。', '英文');
assert.strictEqual(quick.mode, 'quick_translate');
assert.strictEqual(quick.detectedLanguage, '中文');
assert.ok(quick.translatedForeign.includes('acceptance review'));

const koreanQuick = buildQuickMock('明天的需求评审会议我将按时抵达', '韩文');
assert.strictEqual(koreanQuick.targetLanguage, '韩文');
assert.ok(/[가-힣]/.test(koreanQuick.translatedForeign));
assert.ok(!koreanQuick.translatedForeign.includes('Here is'));

const scenario = buildScenarioMock({
  ideaText: '客户希望调整验收时间到下周三下午，语气要更得体一点。',
  scene: '工作沟通',
  tone: '自然得体',
  targetLanguage: '英文'
}, settings);

assert.strictEqual(scenario.mode, 'scenario_talk');
assert.strictEqual(scenario.scene, '工作沟通');
assert.ok(scenario.polishedChinese.includes('验收时间'));
assert.ok(scenario.translatedForeign.includes('acceptance review'));
assert.strictEqual(detectLanguage('Hello'), '英文');

console.log('Smoke test passed.');
