const fs = require('fs');
const path = require('path');

// Compact tuple format: [word, usPhonetic, ukPhonetic, coreChinese, defsArray, exampleSource, exampleTarget]
// defsArray items: [pos, meaning]
const RAW_ENTRIES = [
  ['trace', '/treɪs/', '/treɪs/', '追踪；痕迹', [['v.', '追踪；追溯；查出（问题源头）'], ['n.', '痕迹；踪迹；链路追踪（技术）']], 'We can trace the latency spike directly in the logs.', '我们可以直接在日志中追踪这次延迟飙升的原因。'],
  ['schedule', '/ˈskedʒuːl/', '/ˈʃedjuːl/', '日程；安排；计划表', [['n.', '日程表；进度计划'], ['v.', '安排；预定时间']], 'Let us schedule a quick sync for tomorrow afternoon.', '我们安排明天下午快速同步一下吧。'],
  ['deadline', '/ˈdedlaɪn/', '/ˈdedlaɪn/', '截止日期；最后期限', [['n.', '截止日期；最终期限']], 'Could we confirm the final deadline before Friday?', '我们能在周五前确认最终截止日期吗？'],
  ['status', '/ˈstætəs/', '/ˈsteɪtəs/', '状态；进展情况', [['n.', '状态；当前进展；身份']], 'Here is a brief status update on the release.', '这是本次发布的简要进展同步。'],
  ['process', '/ˈprɑːses/', '/ˈprəʊses/', '流程；过程；处理', [['n.', '流程；工序；进程'], ['v.', '处理；加工']], 'We should streamline the approval process.', '我们应该简化审批流程。'],
  ['project', '/ˈprɑːdʒekt/', '/ˈprɒdʒekt/', '项目；工程；规划', [['n.', '项目；方案'], ['v.', '预测；规划']], 'The project is currently on track for launch.', '目前项目整体按计划推进上线。'],
  ['task', '/tæsk/', '/tɑːsk/', '任务；工作项', [['n.', '任务；待办事项']], 'Please break this feature down into smaller tasks.', '请把这个功能拆分成更细的任务项。'],
  ['draft', '/dræft/', '/drɑːft/', '草稿；初稿；起草', [['n.', '草稿；草案'], ['v.', '起草；拟定']], 'I will share the initial draft by end of day.', '我今天下班前把初稿发给大家。'],
  ['path', '/pæθ/', '/pɑːθ/', '路径；路线；方案方向', [['n.', '路径；文件路径；实施路线']], 'Let us align on the fastest path to production.', '我们对齐一下最快上线的实施路径。'],
  ['ask', '/æsk/', '/ɑːsk/', '询问；请求；核心诉求', [['v.', '询问；请求'], ['n.', '核心诉求；需要对方配合的事项（职场）']], 'My main ask today is sign-off on the timeline.', '我今天的主要诉求是确认时间排期。'],
  ['fast', '/fæst/', '/fɑːst/', '快速的；迅速地', [['adj.', '快的；迅速的'], ['adv.', '快速地']], 'We need a fast iteration cycle for this MVP.', '这个 MVP 需要更快的迭代节奏。'],
  ['data', '/ˈdeɪtə/', '/ˈdeɪtə/', '数据；资料', [['n.', '数据；业务指标资料']], 'Let us make the decision based on actual user data.', '我们基于真实用户数据来做决策。'],
  ['privacy', '/ˈpraɪvəsi/', '/ˈprɪvəsi/', '隐私；保密性', [['n.', '隐私；数据隐私保护']], 'All local records stay on device for better privacy.', '所有本地记录都保留在设备上以保障隐私。'],
  ['mobile', '/ˈmoʊbl/', '/ˈməʊbaɪl/', '移动端的；可移动的', [['adj.', '移动的；手机端的'], ['n.', '移动设备']], 'We should test the layout on mobile screens too.', '我们也需要测试移动端屏幕的排版效果。'],
  ['issue', '/ˈɪʃuː/', '/ˈɪsjuː/', '问题；议题；故障单', [['n.', '问题；缺陷单（Issue）；讨论议题'], ['v.', '发布；签发']], 'We identified two blocking issues during QA.', '我们在测试阶段发现了两个阻塞性问题。'],
  ['module', '/ˈmɑːdʒuːl/', '/ˈmɒdjuːl/', '模块；组件', [['n.', '功能模块；软件组件']], 'Each module should have clear ownership.', '每个模块都应该有明确的负责人。'],
  ['route', '/ruːt/', '/ruːt/', '路线；路由；转发', [['n.', '路线；网络路由'], ['v.', '路由；分派']], 'Please route urgent customer tickets to tier two.', '请将紧急客户工单分派给二线支持。'],
  ['hello', '/həˈloʊ/', '/həˈləʊ/', '你好；打招呼', [['int.', '你好；嗨（开场问候）']], 'Hello team, let us quickly align on today’s priorities.', '大家好，我们先快速对齐一下今天的优先级。'],
  ['hi', '/haɪ/', '/haɪ/', '嗨；你好', [['int.', '嗨；你好（轻松问候）']], 'Hi everyone, thanks for joining on short notice.', '嗨各位，感谢大家临时抽空参会。'],
  ['thanks', '/θæŋks/', '/θæŋks/', '谢谢；感谢', [['n.', '感谢；谢意'], ['int.', '谢谢']], 'Thanks for the quick turnaround on this.', '感谢你这么快就处理并反馈了。'],
  ['please', '/pliːz/', '/pliːz/', '请；麻烦', [['adv.', '请；劳驾'], ['v.', '使满意']], 'Please review the updated spec when you have a moment.', '有空时麻烦帮忙评审一下更新后的文档。'],
  ['sorry', '/ˈsɑːri/', '/ˈsɒri/', '抱歉；不好意思', [['adj.', '抱歉的；遗憾的']], 'Sorry for the delay in getting back to you.', '抱歉让你久等了才回复。'],
  ['align', '/əˈlaɪn/', '/əˈlaɪn/', '对齐；达成一致', [['v.', '对齐目标；达成共识；排齐']], 'Let us align on the scope before kicking off development.', '开发启动前我们先对齐一下需求范围。'],
  ['alignment', '/əˈlaɪnmənt/', '/əˈlaɪnmənt/', '对齐；共识；一致性', [['n.', '目标对齐；跨团队共识']], 'We need clearer alignment between product and engineering.', '产品和研发之间需要更清晰的目标共识。'],
  ['priority', '/praɪˈɔːrəti/', '/praɪˈɒrəti/', '优先级；重点事项', [['n.', '优先级；首要任务']], 'Reliability is our top priority this quarter.', '稳定性是我们本季度的最高优先级。'],
  ['prioritize', '/praɪˈɔːrətaɪz/', '/praɪˈɒrətaɪz/', '排优先级；优先处理', [['v.', '按优先级排序；优先安排']], 'Let us prioritize the fixes that impact core users first.', '我们先优先处理影响核心用户的修复项。'],
  ['sprint', '/sprɪnt/', '/sprɪnt/', '迭代；冲刺周期', [['n.', '敏捷迭代周期（通常1~2周）'], ['v.', '冲刺']], 'Can we fit this enhancement into the next sprint?', '我们能把这个优化排进下个迭代吗？'],
  ['milestone', '/ˈmaɪlstoʊn/', '/ˈmaɪlstəʊn/', '里程碑；关键节点', [['n.', '项目里程碑；阶段性节点']], 'We hit our beta milestone two days ahead of plan.', '我们比原计划提前两天达成了公测里程碑。'],
  ['timeline', '/ˈtaɪmlaɪn/', '/ˈtaɪmlaɪn/', '时间线；排期表', [['n.', '项目时间线；整体排期']], 'Could you share the revised timeline with the client?', '你能把调整后的排期同步给客户吗？'],
  ['roadmap', '/ˈroʊdmæp/', '/ˈrəʊdmæp/', '路线图；产品规划', [['n.', '产品路线图；中长期规划']], 'Offline dictionary support is on our Q2 roadmap.', '离线词典支持已经在我们第二季度的规划里。'],
  ['scope', '/skoʊp/', '/skəʊp/', '范围；需求边界', [['n.', '项目范围；需求边界'], ['v.', '评估范围']], 'Let us keep the MVP scope focused and manageable.', '让我们保持 MVP 范围聚焦且可控。'],
  ['risk', '/rɪsk/', '/rɪsk/', '风险；隐患', [['n.', '风险点；潜在隐患'], ['v.', '冒风险']], 'There are two schedule risks we should flag early.', '有两个进度风险点需要提前同步预警。'],
  ['blocker', '/ˈblɑːkər/', '/ˈblɒkə/', '阻塞项；卡点', [['n.', '阻塞问题；阻碍推进的卡点']], 'Do you have any blockers before tomorrow’s demo?', '明天演示前你这边还有阻塞卡点吗？'],
  ['dependency', '/dɪˈpendənsi/', '/dɪˈpendənsi/', '依赖项；依赖关系', [['n.', '外部依赖；组件依赖项']], 'We need to track cross-team dependencies carefully.', '我们需要密切跟踪跨团队依赖项。'],
  ['deliverable', '/dɪˈlɪvərəbl/', '/dɪˈlɪvərəbl/', '交付物；可交付成果', [['n.', '阶段交付物；输出成果']], 'Let us list all key deliverables for this phase.', '我们把这一阶段的所有核心交付物列出来。'],
  ['stakeholder', '/ˈsteɪkhoʊldər/', '/ˈsteɪkhəʊldə/', '利益相关方；干系人', [['n.', '项目干系人；关键决策方']], 'We should loop in all key stakeholders early.', '我们应该尽早拉齐所有关键干系人。'],
  ['review', '/rɪˈvjuː/', '/rɪˈvjuː/', '评审；复盘；审查', [['n.', '评审会；代码审查；复盘'], ['v.', '审阅；复查']], 'I will join tomorrow’s requirements review on time.', '我会准时参加明天的需求评审会。'],
  ['feedback', '/ˈfiːdbæk/', '/ˈfiːdbæk/', '反馈；意见建议', [['n.', '用户反馈；评审意见']], 'Thanks for the thoughtful feedback on the prototype.', '感谢你对原型提出如此细致的反馈。'],
  ['proposal', '/prəˈpoʊzl/', '/prəˈpəʊzl/', '方案；提案；建议书', [['n.', '解决方案；项目提案']], 'We prepared a lightweight proposal for your review.', '我们准备了一份轻量方案供你审阅。'],
  ['agenda', '/əˈdʒendə/', '/əˈdʒendə/', '议程；会议安排', [['n.', '会议议程；待讨论事项']], 'I have shared the meeting agenda in the calendar invite.', '我已经在日历邀请里同步了会议议程。'],
  ['sync', '/sɪŋk/', '/sɪŋk/', '同步；快速碰头会', [['v.', '同步信息/数据'], ['n.', '简短同步会议（职场常用）']], 'Can we have a 10-minute sync after lunch?', '午饭后我们能开个 10 分钟的快速同步会吗？'],
  ['update', '/ˌʌpˈdeɪt/', '/ˌʌpˈdeɪt/', '更新；最新进展', [['v.', '更新；升级'], ['n.', '最新进展汇报']], 'Could you send a quick update before 5 PM?', '下午 5 点前能发一下最新进展吗？'],
  ['confirm', '/kənˈfɜːrm/', '/kənˈfɜːm/', '确认；核实', [['v.', '确认；证实；敲定']], 'Please confirm if next Wednesday works for your team.', '请确认下周三对你们团队是否方便。'],
  ['clarify', '/ˈklærəfaɪ/', '/ˈklærəfaɪ/', '澄清；说明清楚', [['v.', '澄清误解；进一步说明']], 'Just to clarify, are we targeting beta or full launch?', '确认一下，我们这次目标是内测还是全量发布？'],
  ['approve', '/əˈpruːv/', '/əˈpruːv/', '批准；审批通过', [['v.', '批准；同意；审核通过']], 'Once leadership approves, we can kick off immediately.', '领导审批通过后我们就可以立刻启动。'],
  ['approval', '/əˈpruːvl/', '/əˈpruːvl/', '审批；批准', [['n.', '审批流程；正式同意']], 'This change is pending security approval.', '这项变更正在等待安全审批。'],
  ['sign-off', '/ˈsaɪn ɔːf/', '/ˈsaɪn ɒf/', '签字确认；最终验收通过', [['n.', '正式批准；最终验收签收']], 'We got final sign-off from the design team.', '我们已经拿到了设计团队的最终确认。'],
  ['acceptance', '/əkˈseptəns/', '/əkˈseptəns/', '验收；接受；认可', [['n.', '项目验收；采纳认可']], 'We would like to move the acceptance check to Wednesday.', '我们希望把验收检查调整到周三。'],
  ['acceptance review', '/əkˈseptəns rɪˈvjuː/', '/əkˈseptəns rɪˈvjuː/', '验收评审', [['n.', '阶段交付验收评审']], 'Let us prepare a checklist before the acceptance review.', '验收评审前我们先准备一份核对清单。'],
  ['follow up', '/ˈfɑːloʊ ʌp/', '/ˈfɒləʊ ʌp/', '跟进；后续追踪', [['v.', '持续跟进；回访确认'], ['n.', '后续跟进动作']], 'I will follow up with the vendor tomorrow morning.', '我明天上午去跟进供应商那边。'],
  ['follow-up', '/ˈfɑːloʊ ʌp/', '/ˈfɒləʊ ʌp/', '跟进事项；后续沟通', [['n.', '后续跟进动作；复查'], ['adj.', '后续的']], 'Here are the follow-up items from today’s meeting.', '这是今天会议整理出的后续跟进事项。'],
  ['takeaway', '/ˈteɪkəweɪ/', '/ˈteɪkəweɪ/', '核心结论；关键收获', [['n.', '会议核心结论；关键要点']], 'My biggest takeaway is that latency matters most.', '我最大的收获是响应延迟对体验影响最大。'],
  ['action item', '/ˈækʃn ˈaɪtəm/', '/ˈækʃn ˈaɪtəm/', '行动项；待办落地事项', [['n.', '会议分配的具体待办任务']], 'Let us assign owners to each action item.', '我们给每个待办行动项明确一下负责人。'],
  ['bandwidth', '/ˈbændwɪdθ/', '/ˈbændwɪdθ/', '带宽；个人精力/排期余量', [['n.', '网络带宽；工作精力/时间余量（职场）']], 'I do not have enough bandwidth to take this on this week.', '我这周排期比较满，暂时抽不出精力接这项工作。'],
  ['capacity', '/kəˈpæsəti/', '/kəˈpæsəti/', '产能；容量；人力余量', [['n.', '系统容量；团队人力负荷']], 'The team is already at full capacity for this sprint.', '团队本轮迭代的人力已经排满了。'],
  ['estimate', '/ˈestɪmeɪt/', '/ˈestɪmeɪt/', '预估；估算工时', [['v.', '估算；评估'], ['n.', '预估值；工作量评估']], 'Could you give a rough estimate for the backend work?', '你能粗略评估一下后端开发的工作量吗？'],
  ['effort', '/ˈefərt/', '/ˈefət/', '工作量；投入精力', [['n.', '投入的精力；开发成本']], 'This tweak requires minimal engineering effort.', '这个小改动只需要很小的研发工作量。'],
  ['impact', '/ˈɪmpækt/', '/ˈɪmpækt/', '影响；业务价值', [['n.', '影响范围；实际效果'], ['v.', '对……产生影响']], 'Let us evaluate the impact on existing users first.', '我们先评估一下对存量用户的影响。'],
  ['trade-off', '/ˈtreɪd ɔːf/', '/ˈtreɪd ɒf/', '权衡；取舍', [['n.', '利弊权衡；方案取舍']], 'There is a clear trade-off between speed and accuracy.', '速度和准确度之间存在明显的取舍。'],
  ['workaround', '/ˈwɜːrkəraʊnd/', '/ˈwɜːkəraʊnd/', '临时变通方案；绕过办法', [['n.', '临时解决方案；应急绕行方案']], 'We have a temporary workaround while the root fix ships.', '在根因修复上线前，我们有一个临时变通方案。'],
  ['escalate', '/ˈeskəleɪt/', '/ˈeskəleɪt/', '升级处理；向上反馈', [['v.', '将问题升级上报；扩大']], 'If we do not hear back by noon, let us escalate it.', '如果中午前还没回复，我们就把问题升级上报。'],
  ['onboarding', '/ˈɑːnbɔːrdɪŋ/', '/ˈɒnbɔːdɪŋ/', '新手引导；入职/接入流程', [['n.', '新用户引导；新人入职适应']], 'A smoother onboarding flow will improve retention.', '更顺畅的新手引导流程能提升留存率。'],
  ['retention', '/rɪˈtenʃn/', '/rɪˈtenʃn/', '留存；留存率', [['n.', '用户留存率；保留']], 'Day-7 retention improved after the speed upgrade.', '速度优化后，7 日留存率有所提升。'],
  ['conversion', '/kənˈvɜːrʒn/', '/kənˈvɜːʃn/', '转化；转化率；格式转换', [['n.', '业务转化率；转换过程']], 'We are testing a simpler checkout to lift conversion.', '我们在测试更简洁的下单流程以提升转化率。'],
  ['metric', '/ˈmetrɪk/', '/ˈmetrɪk/', '指标；衡量标准', [['n.', '核心数据指标；度量标准']], 'What is our primary success metric for this launch?', '这次上线的核心成功指标是什么？'],
  ['benchmark', '/ˈbentʃmɑːrk/', '/ˈbentʃmɑːk/', '基准；标杆测试', [['n.', '性能基准；行业标杆'], ['v.', '做基准测试']], 'Let us run a latency benchmark before and after caching.', '我们在加缓存前后分别跑一次延迟基准测试。'],
  ['prototype', '/ˈproʊtətaɪp/', '/ˈprəʊtətaɪp/', '原型；样品', [['n.', '产品原型；早期样机'], ['v.', '制作原型']], 'We built a working prototype to validate the workflow.', '我们做了一个可交互原型来验证核心流程。'],
  ['iteration', '/ˌɪtəˈreɪʃn/', '/ˌɪtəˈreɪʃn/', '迭代；版本演进', [['n.', '产品迭代；循环优化']], 'We can refine the UI in the next iteration.', '我们可以在下一轮迭代里继续打磨界面。'],
  ['feature', '/ˈfiːtʃər/', '/ˈfiːtʃə/', '功能；特性', [['n.', '产品功能；核心特点']], 'This feature directly solves the bidirectional gap.', '这个功能直接解决了双向翻译缺失的问题。'],
  ['requirement', '/rɪˈkwaɪərmənt/', '/rɪˈkwaɪəmənt/', '需求；必要条件', [['n.', '业务需求；产品规格要求']], 'Let us freeze the core requirements before Friday.', '我们在周五前冻结核心需求吧。'],
  ['spec', '/spek/', '/spek/', '规格说明书；设计文档', [['n.', '技术/产品规格文档（specification 简称）']], 'The API behavior is documented in the spec.', '接口行为已经写在规格文档里了。'],
  ['architecture', '/ˈɑːrkɪtektʃər/', '/ˈɑːkɪtektʃə/', '架构；体系结构', [['n.', '系统架构；整体设计结构']], 'A modular architecture makes offline packs easy to plug in.', '模块化架构让离线语音包和词典更容易接入。'],
  ['scalable', '/ˈskeɪləbl/', '/ˈskeɪləbl/', '可扩展的；可伸缩的', [['adj.', '具备良好扩展性的']], 'We want a clean, scalable design for future languages.', '我们希望为后续扩展更多语种留出清晰架构。'],
  ['latency', '/ˈleɪtənsi/', '/ˈleɪtənsi/', '延迟；响应耗时', [['n.', '网络或系统响应延迟']], 'Local dictionary lookup cuts word-query latency to milliseconds.', '本地词典查询把查词延迟降到了毫秒级。'],
  ['throughput', '/ˈθruːpʊt/', '/ˈθruːpʊt/', '吞吐量；处理能力', [['n.', '单位时间处理量；系统吞吐率']], 'Batch processing significantly increased throughput.', '批处理显著提升了系统吞吐量。'],
  ['cache', '/kæʃ/', '/kæʃ/', '缓存；高速缓冲', [['n.', '本地缓存'], ['v.', '缓存数据以加速访问']], 'Repeated translations hit the local cache with zero token cost.', '重复翻译会命中本地缓存，不消耗任何 token。'],
  ['token', '/ˈtoʊkən/', '/ˈtəʊkən/', '词元（AI Token）；令牌', [['n.', '大模型计费词元；身份凭证令牌']], 'Caching frequent phrases helps reduce AI token usage.', '缓存高频短语可以有效减少 AI token 消耗。'],
  ['prompt', '/prɑːmpt/', '/prɒmpt/', '提示词；迅速的；促使', [['n.', 'AI 提示词（Prompt）'], ['adj.', '及时的；迅速的'], ['v.', '提示；促使']], 'A concise prompt saves tokens and speeds up responses.', '精简的提示词既省 token 又能加快响应速度。'],
  ['stream', '/striːm/', '/striːm/', '流；流式传输', [['n.', '数据流；信息流'], ['v.', '流式输出/播放']], 'We enabled streaming so text appears immediately.', '我们开启了流式输出，文字可以实时呈现。'],
  ['endpoint', '/ˈendpɔɪnt/', '/ˈendpɔɪnt/', '接口地址；服务端点', [['n.', 'API 接口端点']], 'Please verify your API endpoint in settings.', '请在设置中核对你的接口地址。'],
  ['payload', '/ˈpeɪloʊd/', '/ˈpeɪləʊd/', '请求体；有效载荷', [['n.', '接口传输的有效数据载荷']], 'Keep the request payload lightweight and clean.', '保持接口请求载荷轻量简洁。'],
  ['schema', '/ˈskiːmə/', '/ˈskiːmə/', '数据结构；模式定义', [['n.', '数据库/JSON 结构定义']], 'We kept the local storage schema backward-compatible.', '我们保持了本地存储结构的向后兼容。'],
  ['timeout', '/ˈtaɪmaʊt/', '/ˈtaɪmaʊt/', '超时；暂停', [['n.', '请求超时；超时时间']], 'Add a fallback whenever the remote API hits a timeout.', '远程接口超时时要给出清晰的降级提示。'],
  ['fallback', '/ˈfɔːlbæk/', '/ˈfɔːlbæk/', '降级兜底；备用方案', [['n.', '异常回退方案；备用机制']], 'System speech serves as a reliable offline fallback.', '系统本地语音可以作为可靠的离线兜底方案。'],
  ['deploy', '/dɪˈplɔɪ/', '/dɪˈplɔɪ/', '部署；发布上线', [['v.', '部署代码/服务；配置上线']], 'We plan to deploy the release candidate tonight.', '我们计划今晚部署候选发布版本。'],
  ['deployment', '/dɪˈplɔɪmənt/', '/dɪˈplɔɪmənt/', '部署；上线发布', [['n.', '部署流程；上线动作']], 'The deployment completed smoothly with zero downtime.', '本次上线零停机顺利完成。'],
  ['release', '/rɪˈliːs/', '/rɪˈliːs/', '发布；发行版本', [['v.', '发布；释放'], ['n.', '软件发行版']], 'Let us double-check the release notes before publishing.', '发布前我们再核对一遍版本更新说明。'],
  ['launch', '/lɔːntʃ/', '/lɔːntʃ/', '上线；启动；推出', [['v.', '正式发布；启动'], ['n.', '产品发布上线']], 'Everything is ready for next Monday’s launch.', '下周一上线前的所有准备工作都已就绪。'],
  ['rollback', '/ˈroʊlbæk/', '/ˈrəʊlbæk/', '回滚；版本回退', [['n.', '版本回滚；应急撤回']], 'Always keep a quick rollback plan ready.', '上线前务必准备好快速回滚预案。'],
  ['hotfix', '/ˈhɑːtfɪks/', '/ˈhɒtfɪks/', '紧急修复；热修复补丁', [['n.', '线上紧急修复补丁']], 'We shipped a hotfix to resolve the login edge case.', '我们发了一个热修复来解决登录边界问题。'],
  ['debug', '/ˌdiːˈbʌɡ/', '/ˌdiːˈbʌɡ/', '调试；排查故障', [['v.', '排查并修复程序缺陷']], 'Logs make it much easier to debug network errors.', '日志让网络异常排查变得容易得多。'],
  ['log', '/lɔːɡ/', '/lɒɡ/', '日志；记录', [['n.', '运行日志；操作记录'], ['v.', '记录日志；登录']], 'Check the error log to see why the request failed.', '查看一下错误日志，定位请求失败的原因。'],
  ['bug', '/bʌɡ/', '/bʌɡ/', '缺陷；程序漏洞', [['n.', '软件 Bug；故障缺陷']], 'We fixed a layout bug in the quick translate popup.', '我们修复了快捷译浮窗里的一个排版缺陷。'],
  ['regression', '/rɪˈɡreʃn/', '/rɪˈɡreʃn/', '回归问题；功能退化', [['n.', '改动引发的旧功能故障回归']], 'Run smoke tests to make sure there are no regressions.', '跑一下冒烟测试确保没有引入功能回归。'],
  ['refactor', '/ˌriːˈfæktər/', '/ˌriːˈfæktə/', '重构；代码整理优化', [['v.', '在不改外部行为前提下重构代码']], 'Let us refactor the speech module to support multiple engines.', '我们重构一下语音模块以支持多引擎切换。'],
  ['pull request', '/pʊl rɪˈkwest/', '/pʊl rɪˈkwest/', '代码合并请求（PR）', [['n.', '代码评审与合并请求']], 'Could you review my pull request when you get a chance?', '有空能帮忙评审一下我的 PR 吗？'],
  ['merge', '/mɜːrdʒ/', '/mɜːdʒ/', '合并；融合', [['v.', '合并分支/数据']], 'Please merge the branch once all checks pass.', '所有检查通过后就可以合并分支了。'],
  ['branch', '/bræntʃ/', '/brɑːntʃ/', '分支；分部', [['n.', '代码分支；分支机构']], 'Create a new feature branch before making changes.', '修改前请先新建一个功能分支。'],
  ['commit', '/kəˈmɪt/', '/kəˈmɪt/', '提交；承诺', [['v.', '提交代码；郑重承诺'], ['n.', '代码提交记录']], 'We should only commit to dates we can confidently hit.', '我们只应该承诺有把握达成的日期。'],
  ['verify', '/ˈverɪfaɪ/', '/ˈverɪfaɪ/', '验证；核实', [['v.', '核验；测试确认']], 'Let us verify the audio output on both US and UK accents.', '我们来验证一下美音和英音的播放效果。'],
  ['validate', '/ˈvælɪdeɪt/', '/ˈvælɪdeɪt/', '校验；验证有效性', [['v.', '验证假设；校验输入参数']], 'We need to validate this assumption with real users.', '我们需要用真实用户来验证这个产品假设。'],
  ['optimize', '/ˈɑːptɪmaɪz/', '/ˈɒptɪmaɪz/', '优化；调优', [['v.', '性能优化；流程改进']], 'We optimized the lookup path to avoid redundant API calls.', '我们优化了查词链路，避免了多余的接口调用。'],
  ['efficient', '/ɪˈfɪʃnt/', '/ɪˈfɪʃnt/', '高效的；省时省力的', [['adj.', '高效率的；精炼的']], 'Keyboard shortcuts make daily translation much more efficient.', '键盘快捷键让日常翻译效率大幅提升。'],
  ['workflow', '/ˈwɜːrkfloʊ/', '/ˈwɜːkfləʊ/', '工作流；操作流程', [['n.', '业务工作流；日常操作闭环']], 'LinguaFlow fits directly into your writing workflow.', 'LinguaFlow 可以无缝融入你的日常写作流程。'],
  ['context', '/ˈkɑːntekst/', '/ˈkɒntekst/', '上下文；语境；背景信息', [['n.', '语境；前因后果背景']], 'Could you share a bit more context before our call?', '开会前能补充一点背景信息吗？'],
  ['summary', '/ˈsʌməri/', '/ˈsʌməri/', '总结；摘要', [['n.', '要点汇总；简报摘要']], 'Here is a quick summary of what we agreed on.', '这是我们刚才达成一致的要点总结。'],
  ['detail', '/ˈdiːteɪl/', '/ˈdiːteɪl/', '细节；详情', [['n.', '细节；具体信息'], ['v.', '详细说明']], 'Let us discuss the implementation details offline.', '我们私下再沟通具体的实现细节。'],
  ['overview', '/ˈoʊvərvjuː/', '/ˈəʊvəvjuː/', '概览；总览', [['n.', '整体概述；宏观介绍']], 'Let me start with a quick overview of the proposal.', '我先快速介绍一下整个方案的概览。'],
  ['brief', '/briːf/', '/briːf/', '简短的；简报；简要说明', [['adj.', '简明的；短暂的'], ['n.', '项目简报'], ['v.', '向……简要汇报']], 'Keep the executive update brief and action-oriented.', '给管理层的同步尽量简明并聚焦行动项。'],
  ['concise', '/kənˈsaɪs/', '/kənˈsaɪs/', '简洁的；精炼的', [['adj.', '言简意赅的']], 'Aim for clear, concise phrasing in business emails.', '商务邮件尽量追求清晰简洁的表达。'],
  ['polite', '/pəˈlaɪt/', '/pəˈlaɪt/', '礼貌的；得体的', [['adj.', '客气礼貌的；措辞得体的']], 'Can we phrase this reminder in a more polite tone?', '我们能用更礼貌得体的语气来表达这个提醒吗？'],
  ['formal', '/ˈfɔːrml/', '/ˈfɔːml/', '正式的；规范的', [['adj.', '正式场合的；书面规范的']], 'Use a formal tone when writing to external partners.', '给外部合作伙伴发邮件时适合用正式语气。'],
  ['natural', '/ˈnætʃrəl/', '/ˈnætʃrəl/', '自然的；地道的', [['adj.', '自然流畅的；母语般地道的']], 'This version sounds much more natural to native speakers.', '这个版本听起来更符合母语者的自然表达习惯。'],
  ['fluent', '/ˈfluːənt/', '/ˈfluːənt/', '流利的；流畅的', [['adj.', '表达流利的；行文顺畅的']], 'Listening at 0.75x helps build fluent pronunciation.', '用 0.75 倍速跟读有助于练出流利的发音。'],
  ['accent', '/ˈæksent/', '/ˈæksent/', '口音；重音', [['n.', '英语口音（美音/英音）；单词重音']], 'You can switch between American and British accents anytime.', '你可以随时在美式和英式口音之间切换。'],
  ['pronunciation', '/prəˌnʌnsiˈeɪʃn/', '/prəˌnʌnsiˈeɪʃn/', '发音；读音', [['n.', '单词或句子的发音']], 'Check the pronunciation before presenting in English.', '英文演示前可以先核对一下关键术语的发音。'],
  ['vocabulary', '/voʊˈkæbjəleri/', '/vəˈkæbjələri/', '词汇；词汇量', [['n.', '个人词汇积累；专业术语表']], 'Saving useful phrases steadily grows your workplace vocabulary.', '把常用表达存入语料库可以持续积累职场词汇。'],
  ['phrase', '/freɪz/', '/freɪz/', '短语；惯用表达；措辞', [['n.', '词组；常用表达'], ['v.', '用某种方式措辞']], 'How would you phrase this politely in English?', '这句话用英文怎么委婉表达比较好？'],
  ['tone', '/toʊn/', '/təʊn/', '语气；口吻；语调', [['n.', '表达语气；沟通口吻']], 'Adjust the tone so it feels collaborative, not pushy.', '调整一下语气，让对方感觉是在协作而不是催促。'],
  ['meeting', '/ˈmiːtɪŋ/', '/ˈmiːtɪŋ/', '会议；会面', [['n.', '工作会议；讨论会']], 'Shall we move the meeting to Thursday morning?', '我们要不要把会议改到周四上午？'],
  ['reschedule', '/ˌriːˈskedʒuːl/', '/ˌriːˈʃedjuːl/', '改期；重新安排时间', [['v.', '重新排期；调整会议时间']], 'Would you mind if we reschedule our call to 3 PM?', '介意我们把通话改到下午 3 点吗？'],
  ['postpone', '/poʊˈspoʊn/', '/pəʊstˈpəʊn/', '推迟；延期', [['v.', '延后；推迟原定安排']], 'We may need to postpone the rollout by two days.', '我们可能需要把全量上线推迟两天。'],
  ['delay', '/dɪˈleɪ/', '/dɪˈleɪ/', '延迟；耽搁', [['n.', '进度延期；耽搁'], ['v.', '推迟；延误']], 'Thank you for your patience despite the slight delay.', '尽管略有延迟，非常感谢你的耐心等待。'],
  ['urgent', '/ˈɜːrdʒənt/', '/ˈɜːdʒənt/', '紧急的；迫切的', [['adj.', '十万火急的；需优先处理的']], 'Is this urgent, or can it wait until tomorrow?', '这件事很紧急吗，还是可以等到明天处理？'],
  ['asap', '/ˌeɪ es eɪ ˈpiː/', '/ˌeɪ es eɪ ˈpiː/', '尽快（as soon as possible）', [['adv.', '越快越好；第一时间']], 'We will investigate and get back to you ASAP.', '我们会尽快排查并第一时间回复你。'],
  ['available', '/əˈveɪləbl/', '/əˈveɪləbl/', '有空的；可用的', [['adj.', '有时间参会的；可获取的']], 'Are you available for a quick chat this afternoon?', '你今天下午有空简单聊一下吗？'],
  ['convenient', '/kənˈviːniənt/', '/kənˈviːniənt/', '方便的；合适的', [['adj.', '时间或操作上方便的']], 'Please let me know what time is most convenient for you.', '请告诉我哪个时间对你来说最方便。'],
  ['flexible', '/ˈfleksəbl/', '/ˈfleksəbl/', '灵活的；可协商调整的', [['adj.', '弹性灵活的；可变通的']], 'My schedule is flexible on Wednesday afternoon.', '我周三下午的时间比较灵活，都可以配合。'],
  ['pending', '/ˈpendɪŋ/', '/ˈpendɪŋ/', '待处理的；等待中的', [['adj.', '悬而未决的；待审批的']], 'Two items are still pending final confirmation.', '还有两项内容正在等待最终确认。'],
  ['completed', '/kəmˈpliːtɪd/', '/kəmˈpliːtɪd/', '已完成', [['adj.', '已经结束并交付的']], 'All pre-launch checks have been completed.', '所有上线前检查项均已完成。'],
  ['progress', '/ˈprɑːɡres/', '/ˈprəʊɡres/', '进展；进度', [['n.', '工作进展；项目进度'], ['v.', '推进']], 'Overall progress is on track with no major risks.', '目前整体进度可控，没有重大风险。'],
  ['owner', '/ˈoʊnər/', '/ˈəʊnə/', '负责人；归属人', [['n.', '事项主责人；项目 Owner']], 'Who is the main owner for the payment integration?', '支付对接这块的主要负责人是谁？'],
  ['collaborate', '/kəˈlæbəreɪt/', '/kəˈlæbəreɪt/', '协作；合作', [['v.', '跨角色共同协作']], 'It has been great collaborating with your team.', '和你们团队合作非常愉快。'],
  ['coordinate', '/koʊˈɔːrdɪneɪt/', '/kəʊˈɔːdɪneɪt/', '协调；统筹对接', [['v.', '协调各方资源与时间']], 'I will coordinate with QA to schedule the regression run.', '我去和测试团队协调安排回归测试时间。'],
  ['support', '/səˈpɔːrt/', '/səˈpɔːt/', '支持；技术支持；配合', [['n.', '技术支持；资源协助'], ['v.', '支持；协助']], 'Thanks so much for your continuous support on this.', '非常感谢你在这件事上一直以来的支持。'],
  ['assist', '/əˈsɪst/', '/əˈsɪst/', '协助；帮忙', [['v.', '协助处理；提供帮助']], 'Happy to assist if you run into any setup issues.', '如果配置过程遇到任何问题，随时乐意协助。'],
  ['attach', '/əˈtætʃ/', '/əˈtætʃ/', '附上；添加附件', [['v.', '在邮件中附带文件']], 'Please find the updated deck attached.', '更新后的演示文档已附在邮件附件中，请查收。'],
  ['attachment', '/əˈtætʃmənt/', '/əˈtætʃmənt/', '附件', [['n.', '邮件附件']], 'I have included the pricing sheet in the attachment.', '我已经在附件里放了报价单。'],
  ['cc', '/ˌsiː ˈsiː/', '/ˌsiː ˈsiː/', '抄送（邮件）', [['v.', '抄送给某人'], ['n.', '邮件抄送栏']], 'I have CC’d Alex to keep him in the loop.', '我抄送了 Alex，方便他同步了解进展。'],
  ['reply', '/rɪˈplaɪ/', '/rɪˈplaɪ/', '回复；答复', [['v.', '回复消息/邮件'], ['n.', '回信；答复']], 'Thanks for your prompt reply.', '感谢你的及时回复。'],
  ['client', '/ˈklaɪənt/', '/ˈklaɪənt/', '客户；委托方', [['n.', '企业客户；客户端（技术）']], 'We should share a clear update with the client today.', '我们今天应该给客户同步一份清晰的进展。'],
  ['customer', '/ˈkʌstəmər/', '/ˈkʌstəmə/', '客户；消费者', [['n.', '最终用户；付费客户']], 'This improvement comes directly from customer feedback.', '这项改进直接来源于客户反馈。'],
  ['contract', '/ˈkɑːntrækt/', '/ˈkɒntrækt/', '合同；协议', [['n.', '商业合同；接口契约']], 'Legal is reviewing the final contract terms.', '法务正在审核最终合同条款。'],
  ['invoice', '/ˈɪnvɔɪs/', '/ˈɪnvɔɪs/', '发票；账单', [['n.', '付款账单；发票']], 'Could you confirm once the invoice is processed?', '账单处理完成后麻烦帮忙确认一下。'],
  ['budget', '/ˈbʌdʒɪt/', '/ˈbʌdʒɪt/', '预算', [['n.', '项目预算；费用额度']], 'We need to stay within the approved API budget.', '我们需要把费用控制在已批复的 API 预算内。'],
  ['cost', '/kɔːst/', '/kɒst/', '成本；费用', [['n.', '花费；成本开销'], ['v.', '花费']], 'Local caching reduces recurring API cost dramatically.', '本地缓存大幅降低了重复调用的接口成本。'],
  ['quality', '/ˈkwɑːləti/', '/ˈkwɒləti/', '质量；品质', [['n.', '产品质量；语音音质']], 'We never want to compromise translation quality.', '我们绝不希望以牺牲翻译质量为代价。'],
  ['accuracy', '/ˈækjərəsi/', '/ˈækjərəsi/', '准确度；精确性', [['n.', '翻译或识别的准确性']], 'Dictionary lookup guarantees phonetic accuracy.', '词典查询能保证音标和释义的准确性。'],
  ['performance', '/pərˈfɔːrməns/', '/pəˈfɔːməns/', '性能；工作表现', [['n.', '系统性能；员工绩效']], 'Startup performance feels noticeably snappier now.', '现在应用的启动性能体感快了不少。'],
  ['experience', '/ɪkˈspɪriəns/', '/ɪkˈspɪəriəns/', '体验；经验', [['n.', '用户体验（UX）；从业经验']], 'Small details add up to a much smoother user experience.', '打磨好小细节能显著提升整体用户体验。'],
  ['interface', '/ˈɪntərfeɪs/', '/ˈɪntəfeɪs/', '界面；接口', [['n.', '用户界面（UI）；程序接口']], 'Keep the floating interface compact and distraction-free.', '让浮窗界面保持紧凑、无干扰。'],
  ['shortcut', '/ˈʃɔːrtkʌt/', '/ˈʃɔːtkʌt/', '快捷键；捷径', [['n.', '键盘快捷键；高效途径']], 'Press Alt+S as a shortcut to hear the translation.', '按 Alt+S 快捷键即可收听当前译文。'],
  ['clipboard', '/ˈklɪpbɔːrd/', '/ˈklɪpbɔːd/', '剪贴板', [['n.', '系统复制剪贴板']], 'The translated text has been copied to your clipboard.', '译文已经复制到你的剪贴板。'],
  ['offline', '/ˌɔːfˈlaɪn/', '/ˌɒfˈlaɪn/', '离线的；私下沟通', [['adj.', '离线可用的；不联网的'], ['adv.', '离线地；会后私下沟通']], 'Let us take this detailed discussion offline.', '这个细节问题我们会后私下沟通吧。'],
  ['online', '/ˌɑːnˈlaɪn/', '/ˌɒnˈlaɪn/', '在线的；联网的', [['adj.', '联网的；线上的']], 'Online neural voices offer studio-grade clarity.', '在线神经语音能提供录音室级别的清晰度。'],
  ['download', '/ˈdaʊnloʊd/', '/ˈdaʊnləʊd/', '下载', [['v.', '从网络下载文件'], ['n.', '已下载的内容']], 'You can download an offline voice pack once and reuse it forever.', '离线语音包下载一次后就可以永久本地复用。'],
  ['install', '/ɪnˈstɔːl/', '/ɪnˈstɔːl/', '安装；配置', [['v.', '安装软件或语音包']], 'No extra setup is needed once the pack is installed.', '语音包安装好后无需再做额外配置。'],
  ['configure', '/kənˈfɪɡjər/', '/kənˈfɪɡə/', '配置；设置', [['v.', '配置系统参数']], 'You can configure your preferred accent in Settings.', '你可以在设置里配置偏好的英语口音。'],
  ['setting', '/ˈsetɪŋ/', '/ˈsetɪŋ/', '设置；选项', [['n.', '偏好设置项']], 'Your accent setting syncs across all panels automatically.', '你的口音设置会在所有面板间自动同步。'],
  ['preference', '/ˈprefrəns/', '/ˈprefrəns/', '偏好；首选', [['n.', '个人使用偏好']], 'Do you have a preference between US and UK English?', '在美式和英式英语之间，你更偏好哪一种？'],
  ['default', '/dɪˈfɔːlt/', '/dɪˈfɔːlt/', '默认；缺省值', [['n.', '默认配置'], ['adj.', '默认的']], 'American English is selected as the default accent.', '默认选中了美式英语作为朗读口音。'],
  ['option', '/ˈɑːpʃn/', '/ˈɒpʃn/', '选项；备选方案', [['n.', '可选项；方案选择']], 'Let us compare both options and pick the simpler one.', '我们对比一下两个方案，选更简洁的那个。'],
  ['recommend', '/ˌrekəˈmend/', '/ˌrekəˈmend/', '推荐；建议', [['v.', '推荐方案；给出建议']], 'I recommend enabling local cache to save AI tokens.', '建议开启本地缓存来减少 AI token 消耗。'],
  ['suggest', '/səɡˈdʒest/', '/səˈdʒest/', '建议；提议', [['v.', '委婉提出建议']], 'I would suggest breaking this into two small releases.', '我建议把这块拆成两个小版本发布。'],
  ['adjust', '/əˈdʒʌst/', '/əˈdʒʌst/', '调整；微调', [['v.', '调整计划/参数']], 'Can we adjust the speech speed to 0.75x for shadowing?', '我们能把语速调成 0.75 倍方便跟读吗？'],
  ['adjustment', '/əˈdʒʌstmənt/', '/əˈdʒʌstmənt/', '调整；修改项', [['n.', '细微调整；方案变动']], 'Do we need any adjustments to the current plan?', '目前的方案还需要做一些调整吗？'],
  ['solution', '/səˈluːʃn/', '/səˈluːʃn/', '解决方案；办法', [['n.', '技术或业务解决方案']], 'This hybrid approach gives us the best practical solution.', '这种混合架构为我们提供了最实用的解决方案。'],
  ['approach', '/əˈproʊtʃ/', '/əˈprəʊtʃ/', '方法；思路；处理方式', [['n.', '解决思路；实现路径'], ['v.', '接近；接洽']], 'I like this approach because it works offline too.', '我喜欢这个思路，因为它离线也能正常工作。'],
  ['strategy', '/ˈstrætədʒi/', '/ˈstrætədʒi/', '策略；战略', [['n.', '整体策略；打法']], 'Our caching strategy eliminates duplicate token spend.', '我们的缓存策略消除了重复的 token 开销。'],
  ['goal', '/ɡoʊl/', '/ɡəʊl/', '目标；目的', [['n.', '核心目标；预期结果']], 'Our goal is instant lookup with minimal token usage.', '我们的目标是实现秒级查词并尽可能少耗 token。'],
  ['objective', '/əbˈdʒektɪv/', '/əbˈdʒektɪv/', '目标；客观的', [['n.', '阶段目标（OKR 中的 O）'], ['adj.', '客观公正的']], 'Let us make sure every task ties back to our core objective.', '让我们确保每项任务都服务于核心目标。'],
  ['result', '/rɪˈzʌlt/', '/rɪˈzʌlt/', '结果；成效', [['n.', '执行结果；产出成效']], 'The test results look clean across all cases.', '所有用例的测试结果都非常干净。'],
  ['output', '/ˈaʊtpʊt/', '/ˈaʊtpʊt/', '输出；产出', [['n.', '系统输出；工作产出'], ['v.', '输出']], 'Streaming shows the output as soon as the first word arrives.', '流式输出能在首个词返回时立刻展示内容。'],
  ['input', '/ˈɪnpʊt/', '/ˈɪnpʊt/', '输入；意见投入', [['n.', '用户输入；参会意见'], ['v.', '输入']], 'We would love your input before finalizing the design.', '在最终定稿前很想听听你的意见。'],
  ['insight', '/ˈɪnsaɪt/', '/ˈɪnsaɪt/', '洞察；深刻见解', [['n.', '用户洞察；关键发现']], 'That user interview gave us a really valuable insight.', '那次用户访谈给了我们非常有价值的洞察。'],
  ['scenario', '/səˈnærioʊ/', '/səˈnɑːriəʊ/', '场景；情景', [['n.', '使用场景；业务假设情形']], 'Scenario Talk tailors your phrasing to the workplace context.', '场景话术可以根据具体职场语境定制更得体的表达。'],
  ['template', '/ˈtempleɪt/', '/ˈtempleɪt/', '模板；范本', [['n.', '常用话术/文档模板']], 'Save your favorite email replies as reusable templates.', '把常用邮件回复收藏下来当作可复用模板。'],
  ['corpus', '/ˈkɔːrpəs/', '/ˈkɔːpəs/', '语料库；表达库', [['n.', '个人沉淀的语料集合']], 'Review your saved corpus regularly with playlist mode.', '用连播模式定期复习你收藏的个人语料库。'],
  ['favorite', '/ˈfeɪvərɪt/', '/ˈfeɪvərɪt/', '收藏；最喜欢的', [['v.', '收藏标记'], ['n.', '收藏项'], ['adj.', '偏爱的']], 'Star high-frequency expressions to find them in Favorites.', '给高频表达点星标，方便在已收藏里随时找到。'],
  ['search', '/sɜːrtʃ/', '/sɜːtʃ/', '搜索；查找', [['v.', '检索；搜索'], ['n.', '查询']], 'You can search past translations instantly in the corpus.', '你可以在语料库里即时检索历史翻译记录。'],
  ['filter', '/ˈfɪltər/', '/ˈfɪltə/', '筛选；过滤器', [['v.', '按条件过滤'], ['n.', '筛选器']], 'Filter by source type to view only scenario scripts.', '按来源筛选即可只查看场景话术记录。'],
  ['export', '/ɪkˈspɔːrt/', '/ɪkˈspɔːt/', '导出；输出', [['v.', '导出数据/文件'], ['n.', '导出项']], 'Users may want to export their saved expressions later.', '用户后续可能会希望导出自己收藏的表达。'],
  ['import', '/ɪmˈpɔːrt/', '/ɪmˈpɔːt/', '导入；引入', [['v.', '导入外部词典或数据']], 'You can import extra JSON dictionaries into the local folder.', '你可以把扩展 JSON 词典导入本地目录中使用。'],
  ['version', '/ˈvɜːrʒn/', '/ˈvɜːʃn/', '版本；译本', [['n.', '软件版本号；文案版本']], 'This version adds US/UK accents and zero-token caching.', '这个版本新增了美英双口音切换和零 Token 本地缓存。'],
  ['stable', '/ˈsteɪbl/', '/ˈsteɪbl/', '稳定的；可靠的', [['adj.', '运行稳定无波动的']], 'Offline playback keeps pronunciation stable even without Wi-Fi.', '离线朗读让没有 Wi-Fi 时发音依然稳定可靠。'],
  ['reliable', '/rɪˈlaɪəbl/', '/rɪˈlaɪəbl/', '可靠的；值得信赖的', [['adj.', '稳定可信赖的']], 'A dual-layer audio engine ensures reliable playback.', '双层音频引擎确保每次点击朗读都稳定可靠。'],
  ['standard', '/ˈstændərd/', '/ˈstændəd/', '标准的；规范', [['adj.', '标准规范的'], ['n.', '行业标准']], 'Standard American English is widely used in global tech teams.', '标准美式英语在全球科技团队中使用最广泛。'],
  ['accurate', '/ˈækjərət/', '/ˈækjərət/', '准确的；精准的', [['adj.', '精准无误的']], 'Verified dictionary entries provide accurate phonetics.', '经校对的词典词条能够提供准确音标。'],
  ['clear', '/klɪr/', '/klɪə/', '清晰的；清楚的；清空', [['adj.', '表达清晰明了的'], ['v.', '清空；清除']], 'Thanks for making the requirements so clear.', '感谢你把需求梳理得如此清晰。'],
  ['simple', '/ˈsɪmpl/', '/ˈsɪmpl/', '简单的；简洁的', [['adj.', '简洁易懂的']], 'Keep the main interaction simple and intuitive.', '保持核心交互简单直观。'],
  ['complex', '/kəmˈpleks/', '/ˈkɒmpleks/', '复杂的；综合的', [['adj.', '结构复杂的']], 'Save AI tokens for complex sentences and nuanced tone.', '把 AI token 留给复杂长句和精细语气润色。'],
  ['balance', '/ˈbæləns/', '/ˈbæləns/', '平衡；兼顾', [['n.', '平衡点'], ['v.', '权衡兼顾']], 'This hits a great balance between cost and quality.', '这个方案在成本和体验质量之间取得了很好的平衡。'],
  ['can\'t', '/kænt/', '/kɑːnt/', '不能；无法', [['v.', '不能（cannot 的缩写，美英音差异典型词）']], 'I can’t make the 2 PM slot, could we move it to 3 PM?', '我下午 2 点抽不开身，能改到 3 点吗？'],
  ['often', '/ˈɔːfn/', '/ˈɒfn/', '经常；常常', [['adv.', '频繁地；时常']], 'We often reuse the same workplace phrases every week.', '我们每周都会反复用到很多相同的职场表达。'],
  ['either', '/ˈiːðər/', '/ˈaɪðə/', '任一；也（用于否定）', [['pron.', '两者中的任意一个'], ['conj.', '或者']], 'Either Tuesday or Wednesday afternoon works for me.', '周二或周三下午对我来说都可以。'],
  ['neither', '/ˈniːðər/', '/ˈnaɪðə/', '两者都不', [['pron.', '两者皆非']], 'Neither option requires changing your existing workflow.', '这两个方案都不需要改变你现有的使用习惯。'],
  ['better', '/ˈbetər/', '/ˈbetə/', '更好的；更佳地', [['adj.', '更优秀的'], ['adv.', '更好地']], 'Hearing both accents gives you better listening confidence.', '同时听美音和英音能让你在真实会议中更有听力底气。'],
  ['water', '/ˈwɔːtər/', '/ˈwɔːtə/', '水；浇水', [['n.', '水（美英音 r 音与 t 闪音典型词）']], 'Let us grab a quick glass of water before the next session.', '下一场会议前我们先倒杯水休息一下。'],
  ['letter', '/ˈletər/', '/ˈletə/', '信件；字母', [['n.', '正式信函；字母']], 'Please double-check every letter of the API key.', '请仔细核对 API Key 的每一个字符。'],
  ['matter', '/ˈmætər/', '/ˈmætə/', '事情；重要；有关系', [['n.', '事项；问题'], ['v.', '要紧；重要']], 'Clear communication matters more than fancy vocabulary.', '清晰的沟通比华丽的词汇更重要。'],
  ['opportunity', '/ˌɑːpərˈtuːnəti/', '/ˌɒpəˈtjuːnəti/', '机会；契机', [['n.', '发展机遇；好机会']], 'Thanks for the opportunity to walk through our progress.', '感谢给我这次机会汇报我们的进展。'],
  ['documentation', '/ˌdɑːkjumenˈteɪʃn/', '/ˌdɒkjumenˈteɪʃn/', '文档；技术资料', [['n.', '系统文档；使用手册']], 'Let us update the documentation alongside the code.', '我们在改代码的同时把文档也同步更新一下。'],
  ['permission', '/pərˈmɪʃn/', '/pəˈmɪʃn/', '权限；许可', [['n.', '访问权限；批准许可']], 'Could you grant me read permission on that repository?', '能帮忙给我那个仓库的只读权限吗？'],
  ['credential', '/krəˈdenʃl/', '/krəˈdenʃl/', '凭证；密钥凭据', [['n.', '认证凭据；账号密钥']], 'Never commit personal API credentials to version control.', '切勿把个人 API 密钥提交到代码仓库中。'],
  ['environment', '/ɪnˈvaɪrənmənt/', '/ɪnˈvaɪrənmənt/', '环境；运行环境', [['n.', '开发/测试/生产环境']], 'The fix works in both staging and production environments.', '这个修复在预发和生产环境都运行正常。'],
  ['production', '/prəˈdʌkʃn/', '/prəˈdʌkʃn/', '生产环境；正式产出', [['n.', '线上生产环境；生产制造']], 'Let us monitor error rates closely after pushing to production.', '发布到生产环境后我们密切关注一下错误率。'],
  ['staging', '/ˈsteɪdʒɪŋ/', '/ˈsteɪdʒɪŋ/', '预发环境；测试部署阶段', [['n.', '上线前的预发布验证环境']], 'Please run one last check on staging before we ship.', '正式上线前请在预发环境做最后一遍验证。'],
  ['monitor', '/ˈmɑːnɪtər/', '/ˈmɒnɪtə/', '监控；监测；显示器', [['v.', '持续监控指标'], ['n.', '监控面板；显示器']], 'We will monitor response latency over the next 24 hours.', '接下来 24 小时我们会持续监控响应延迟。'],
  ['alert', '/əˈlɜːrt/', '/əˈlɜːt/', '告警；提醒', [['n.', '系统告警通知'], ['v.', '提醒预警']], 'No critical alerts fired after the latest update.', '最新版本上线后没有触发任何严重告警。'],
  ['incident', '/ˈɪnsɪdənt/', '/ˈɪnsɪdənt/', '线上事故；突发事件', [['n.', '生产故障事件']], 'We documented the root cause in the incident postmortem.', '我们在事故复盘报告中记录了根本原因。'],
  ['root cause', '/ruːt kɔːz/', '/ruːt kɔːz/', '根本原因；根因', [['n.', '故障或问题的核心根因']], 'We found the root cause and applied a permanent fix.', '我们已经定位到根因并完成了彻底修复。'],
  ['postmortem', '/ˌpoʊstˈmɔːrtəm/', '/ˌpəʊstˈmɔːtəm/', '事后复盘；故障复盘会', [['n.', '项目或故障事后复盘总结']], 'Let us schedule a blameless postmortem for Friday.', '我们周五安排一场对事不对人的复盘会吧。'],
  ['resolve', '/rɪˈzɑːlv/', '/rɪˈzɒlv/', '解决；化解', [['v.', '彻底解决问题；解析']], 'This patch resolves the English-to-Chinese direction bug.', '这个补丁解决了英文误翻英文的方向问题。'],
  ['investigate', '/ɪnˈvestɪɡeɪt/', '/ɪnˈvestɪɡeɪt/', '排查；调查研究', [['v.', '深入排查故障或核查原因']], 'I am investigating the issue now and will update shortly.', '我正在排查这个问题，很快同步结论。'],
  ['reproduce', '/ˌriːprəˈduːs/', '/ˌriːprəˈdjuːs/', '复现；重现', [['v.', '复现缺陷步骤']], 'Could you share the exact steps to reproduce the bug?', '你能提供一下复现这个问题的具体步骤吗？'],
  ['expected', '/ɪkˈspektɪd/', '/ɪkˈspektɪd/', '预期的；符合预料的', [['adj.', '按预期发生的']], 'Everything behaves as expected across both modes.', '两种模式下的表现都完全符合预期。'],
  ['behavior', '/bɪˈheɪvjər/', '/bɪˈheɪvjə/', '行为；表现（美式拼写）', [['n.', '系统运行表现；用户行为']], 'This matches the expected behavior in auto mode.', '这符合自动模式下的预期行为。'],
  ['behaviour', '/bɪˈheɪvjər/', '/bɪˈheɪvjə/', '行为；表现（英式拼写）', [['n.', '系统运行表现；用户行为']], 'This matches the expected behaviour in auto mode.', '这符合自动模式下的预期行为。'],
  ['color', '/ˈkʌlər/', '/ˈkʌlə/', '颜色；色调（美式拼写）', [['n.', '色彩；颜色']], 'The cyan accent color makes active controls easy to spot.', '青色强调色让激活状态的控件一目了然。'],
  ['colour', '/ˈkʌlər/', '/ˈkʌlə/', '颜色；色调（英式拼写）', [['n.', '色彩；颜色']], 'The cyan accent colour makes active controls easy to spot.', '青色强调色让激活状态的控件一目了然。'],
  ['center', '/ˈsentər/', '/ˈsentə/', '中心；居中（美式拼写）', [['n.', '中心'], ['v.', '居中对齐']], 'Center the quick popup when the app launches.', '应用启动时将快捷浮窗居中显示。'],
  ['centre', '/ˈsentər/', '/ˈsentə/', '中心；居中（英式拼写）', [['n.', '中心'], ['v.', '居中对齐']], 'Centre the quick popup when the app launches.', '应用启动时将快捷浮窗居中显示。'],
  ['api', '/ˌeɪ piː ˈaɪ/', '/ˌeɪ piː ˈaɪ/', '应用程序接口（API）', [['n.', '系统间通信接口']], 'Local cache prevents unnecessary remote API calls.', '本地缓存避免了不必要的远程 API 调用。'],
  ['mvp', '/ˌem viː ˈpiː/', '/ˌem viː ˈpiː/', '最小可行产品（MVP）', [['n.', '用于快速验证核心价值的最小可用版本']], 'Focus on the core loop first for our MVP.', 'MVP 阶段先聚焦把核心闭环做好。'],
  ['ui', '/ˌjuː ˈaɪ/', '/ˌjuː ˈaɪ/', '用户界面（UI）', [['n.', '可视化交互界面']], 'The updated UI keeps both accent buttons compact.', '更新后的界面让美英音切换按钮保持紧凑清晰。'],
  ['ux', '/ˌjuː ˈeks/', '/ˌjuː ˈeks/', '用户体验（UX）', [['n.', '用户整体使用感受']], 'Instant word lookup makes a huge difference to UX.', '毫秒级查词能大幅提升整体用户体验。'],
  ['qa', '/ˌkjuː ˈeɪ/', '/ˌkjuː ˈeɪ/', '质量保证；测试（QA）', [['n.', '测试团队；质量保障环节']], 'QA signed off on the build this morning.', '测试团队今天上午已经验收通过了这个构建。'],
  ['pr', '/ˌpiː ˈɑːr/', '/ˌpiː ˈɑː/', '代码合并请求（PR）；公关', [['n.', 'Pull Request 代码合并请求']], 'Left a couple of minor comments on your PR.', '我在你的 PR 里留了两条小建议。'],
  ['kpi', '/ˌkeɪ piː ˈaɪ/', '/ˌkeɪ piː ˈaɪ/', '关键绩效指标（KPI）', [['n.', '核心量化考核指标']], 'Response speed is one of our core product KPIs.', '响应速度是我们核心的产品指标之一。'],
  ['okr', '/ˌoʊ keɪ ˈɑːr/', '/ˌəʊ keɪ ˈɑː/', '目标与关键结果（OKR）', [['n.', '目标管理框架']], 'Let us review our Q3 OKR progress next Monday.', '下周一我们复盘一下第三季度 OKR 进展。'],
  ['roi', '/ˌɑːr oʊ ˈaɪ/', '/ˌɑːr əʊ ˈaɪ/', '投资回报率（ROI）', [['n.', '投入产出比']], 'Adding an offline dictionary has the highest ROI.', '增加离线词典是投入产出比最高的优化。'],
  ['eta', '/ˌiː tiː ˈeɪ/', '/ˌiː tiː ˈeɪ/', '预计完成/到达时间（ETA）', [['n.', '预计交付时间']], 'What is the ETA for the final design assets?', '最终设计稿预计什么时候能给到？'],
  ['fyi', '/ˌef waɪ ˈaɪ/', '/ˌef waɪ ˈaɪ/', '仅供参考；供你知悉（FYI）', [['abbr.', 'For Your Information（邮件常用）']], 'FYI, we updated the test server endpoint this morning.', '同步知悉，我们今天上午更新了测试服接口地址。'],
  ['tbd', '/ˌtiː biː ˈdiː/', '/ˌtiː biː ˈdiː/', '待定（To Be Determined）', [['abbr.', '尚未最终确定']], 'The exact launch date is still TBD.', '具体上线日期目前仍待定。'],
  ['eod', '/ˌiː oʊ ˈdiː/', '/ˌiː əʊ ˈdiː/', '今日下班前（End of Day）', [['abbr.', '当天工作结束前']], 'I will send over the summary by EOD.', '我会在今天下班前把总结发过去。'],
  ['wfh', '/ˌdʌbljuː ef ˈeɪtʃ/', '/ˌdʌbljuː ef ˈeɪtʃ/', '居家办公（Work From Home）', [['abbr.', '远程在家办公']], 'I will be WFH tomorrow morning and join via video.', '我明天上午居家办公，会通过视频连线参会。'],
  ['ooo', '/ˌoʊ oʊ ˈoʊ/', '/ˌəʊ əʊ ˈəʊ/', '不在办公室；休假中（Out of Office）', [['abbr.', '外出或休假不在岗']], 'Just a heads-up that I am OOO this Friday.', '提前同步一下，我这周五休假不在岗。'],
  ['heads-up', '/ˌhedz ˈʌp/', '/ˌhedz ˈʌp/', '提前提醒；预先通知', [['n.', '事先知会一声']], 'Thanks for the early heads-up about the schedule shift.', '感谢你提前告知排期变动。'],
  ['in the loop', '/ɪn ðə luːp/', '/ɪn ðə luːp/', '保持同步；知情', [['phr.', '随时了解项目进展']], 'Please keep me in the loop if anything changes.', '如果有任何变动麻烦随时同步我一声。'],
  ['on track', '/ɑːn træk/', '/ɒn træk/', '按计划推进；进展正常', [['phr.', '进度符合预期']], 'All core deliverables are on track for Friday.', '所有核心交付物目前都按计划推进，周五可交付。'],
  ['touch base', '/tʌtʃ beɪs/', '/tʌtʃ beɪs/', '简单碰一下；快速联系', [['phr.', '简短沟通对齐近况']], 'Let us touch base next Tuesday to review user feedback.', '下周二我们简单碰一下，看看用户反馈。'],
  ['wrap up', '/ræp ʌp/', '/ræp ʌp/', '收尾；结束总结', [['phr.', '完成收尾工作或结束会议']], 'Let us wrap up here and share notes in the channel.', '我们今天就到这里收尾，纪要稍后发群里。'],
  ['kick off', '/kɪk ɔːf/', '/kɪk ɒf/', '正式启动；开场', [['phr.', '启动项目或会议']], 'We will kick off the new sprint tomorrow at 10 AM.', '我们明天上午 10 点正式启动新迭代。'],
  ['deep dive', '/diːp daɪv/', '/diːp daɪv/', '深入探讨；深度分析', [['n.', '针对某主题的专题深挖']], 'Let us schedule a deep dive into the voice architecture.', '我们专门约个时间深入探讨一下语音架构方案。'],
  ['next step', '/nekst step/', '/nekst step/', '下一步计划；后续行动', [['n.', '接下来的推进步骤']], 'Let us align on our immediate next steps.', '我们来对齐一下接下来的推进步骤。'],
  ['pain point', '/peɪn pɔɪnt/', '/peɪn pɔɪnt/', '痛点；核心困扰', [['n.', '用户最迫切想解决的问题']], 'Slow response time was the biggest pain point.', '响应偏慢之前是用户最大的痛点。'],
  ['use case', '/juːs keɪs/', '/juːs keɪs/', '使用场景；用例', [['n.', '具体业务应用情景']], 'Word lookup and email polishing are our top two use cases.', '查单词和邮件润色是我们最高频的两个使用场景。'],
  ['best practice', '/best ˈpræktɪs/', '/best ˈpræktɪs/', '最佳实践；规范做法', [['n.', '行业公认的高效规范方法']], 'Using a local cache is a standard best practice.', '使用本地缓存是业内标准的最佳实践。'],
  ['edge case', '/edʒ keɪs/', '/edʒ keɪs/', '边界情况；极端场景', [['n.', '少见但容易出错的特殊输入情形']], 'Make sure we cover the mixed-language edge case.', '确保我们也覆盖了中英混排这种边界情况。'],
  ['bottleneck', '/ˈbɑːtlnek/', '/ˈbɒtlnek/', '瓶颈；卡脖子环节', [['n.', '限制整体效率的关键环节']], 'Network round-trips were the main speed bottleneck.', '网络往返延迟曾是主要的速度瓶颈。'],
  ['turnaround', '/ˈtɜːrnəraʊnd/', '/ˈtɜːnəraʊnd/', '响应周期；处理速度', [['n.', '从收到任务到交付的周转耗时']], 'Appreciate the super fast turnaround on this request!', '非常感谢这么快的处理和反馈速度！'],
  ['bandwidth', '/ˈbændwɪdθ/', '/ˈbændwɪdθ/', '带宽；精力余量', [['n.', '网络带宽；个人排期精力']], 'Let me check my bandwidth and get back to you.', '我确认一下排期精力再回复你。']
];

const BUILTIN_MAP = new Map();
RAW_ENTRIES.forEach(([word, us, uk, core, defs, exSource, exTarget]) => {
  const key = String(word).trim().toLowerCase();
  if (!key || BUILTIN_MAP.has(key)) return;
  BUILTIN_MAP.set(key, {
    word: key,
    phoneticUs: us || '',
    phoneticUk: uk || us || '',
    translatedForeign: core,
    definitions: (defs || []).map(([pos, meaning]) => ({ pos, meaning })),
    example: exSource ? { source: exSource, target: exTarget || '' } : null
  });
});

const EXTERNAL_MAP = new Map();
let externalDictDir = '';

function normalizeExternalEntry(word, raw) {
  const key = String(word || (raw && raw.word) || '').trim().toLowerCase();
  if (!key || !raw) return null;

  if (typeof raw === 'string') {
    const meaning = raw.trim();
    if (!meaning) return null;
    return {
      word: key,
      phoneticUs: '',
      phoneticUk: '',
      translatedForeign: meaning,
      definitions: [{ pos: '释义', meaning }],
      example: null
    };
  }

  const core = String(raw.translatedForeign || raw.translation || raw.core || raw.meaning || '').trim();
  if (!core) return null;

  const defs = Array.isArray(raw.definitions)
    ? raw.definitions
      .map((item) => ({
        pos: String((item && item.pos) || '').trim(),
        meaning: String((item && item.meaning) || '').trim()
      }))
      .filter((item) => item.meaning)
      .slice(0, 3)
    : [{ pos: String(raw.pos || '释义').trim(), meaning: core }];

  const phoneticUs = String(raw.phoneticUs || raw.us || raw.phonetic || '').trim();
  const phoneticUk = String(raw.phoneticUk || raw.uk || raw.phonetic || phoneticUs).trim();
  const example = raw.example && (raw.example.source || raw.example.target)
    ? {
      source: String(raw.example.source || '').trim(),
      target: String(raw.example.target || '').trim()
    }
    : null;

  return {
    word: key,
    phoneticUs,
    phoneticUk,
    translatedForeign: core,
    definitions: defs,
    example
  };
}

function initExternalDictionaries(userDataPath) {
  EXTERNAL_MAP.clear();
  if (!userDataPath) return { dir: '', loadedCount: 0, files: [] };

  externalDictDir = path.join(userDataPath, 'dictionaries');
  try {
    if (!fs.existsSync(externalDictDir)) {
      fs.mkdirSync(externalDictDir, { recursive: true });
    }
  } catch (_error) {
    return { dir: externalDictDir, loadedCount: 0, files: [] };
  }

  const files = [];
  let loadedCount = 0;
  try {
    const entries = fs.readdirSync(externalDictDir).filter((name) => name.toLowerCase().endsWith('.json'));
    entries.forEach((fileName) => {
      try {
        const fullPath = path.join(externalDictDir, fileName);
        const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        let fileCount = 0;
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            const entry = normalizeExternalEntry(item && item.word, item);
            if (entry) {
              EXTERNAL_MAP.set(entry.word, entry);
              fileCount += 1;
            }
          });
        } else if (parsed && typeof parsed === 'object') {
          Object.keys(parsed).forEach((key) => {
            const entry = normalizeExternalEntry(key, parsed[key]);
            if (entry) {
              EXTERNAL_MAP.set(entry.word, entry);
              fileCount += 1;
            }
          });
        }
        if (fileCount > 0) {
          files.push(fileName);
          loadedCount += fileCount;
        }
      } catch (_error) {
        // Ignore malformed external dictionary files.
      }
    });
  } catch (_error) {
    // Ignore unreadable directory errors.
  }

  return { dir: externalDictDir, loadedCount, files };
}

function candidateLemmas(word) {
  const clean = String(word || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!clean) return [];
  const candidates = [clean];

  if (clean.includes(' ')) return candidates;

  if (clean.endsWith('ies') && clean.length > 4) {
    candidates.push(`${clean.slice(0, -3)}y`);
  }
  if (clean.endsWith('es') && clean.length > 3) {
    candidates.push(clean.slice(0, -2));
    candidates.push(clean.slice(0, -1));
  }
  if (clean.endsWith('s') && !clean.endsWith('ss') && clean.length > 3) {
    candidates.push(clean.slice(0, -1));
  }
  if (clean.endsWith('ied') && clean.length > 4) {
    candidates.push(`${clean.slice(0, -3)}y`);
  }
  if (clean.endsWith('ed') && clean.length > 4) {
    const stem = clean.slice(0, -2);
    candidates.push(stem);
    candidates.push(`${stem}e`);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (clean.endsWith('ing') && clean.length > 5) {
    const stem = clean.slice(0, -3);
    candidates.push(stem);
    candidates.push(`${stem}e`);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }

  return Array.from(new Set(candidates));
}

function lookupWord(inputText) {
  const candidates = candidateLemmas(inputText);
  for (const key of candidates) {
    if (EXTERNAL_MAP.has(key)) {
      return { ...EXTERNAL_MAP.get(key), matchedKey: key, fromExternal: true };
    }
    if (BUILTIN_MAP.has(key)) {
      return { ...BUILTIN_MAP.get(key), matchedKey: key, fromExternal: false };
    }
  }
  return null;
}

function getDictionaryStats() {
  return {
    builtinCount: BUILTIN_MAP.size,
    externalCount: EXTERNAL_MAP.size,
    totalCount: BUILTIN_MAP.size + EXTERNAL_MAP.size,
    externalDir: externalDictDir
  };
}

module.exports = {
  lookupWord,
  candidateLemmas,
  initExternalDictionaries,
  getDictionaryStats
};
