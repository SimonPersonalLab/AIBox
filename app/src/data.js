/* ================= Mock 数据层（演示用） ================= */

/* ---------- 学生端：8 个进阶实验 ---------- */
export const experiments = [
  {
    no: 1, code: 'L1', title: '商业洞察 · AI 行业研究工作台', diff: 2, st: 'done', score: 88, week: '第1周', hours: 2,
    tags: ['提示工程', '结构化输出'],
    desc: '以「现制咖啡赛道」为对象，分别用 Zero-shot / Few-shot / CoT 三种提示策略产出结构化研究简报，量化对比输出质量，沉淀你自己的 Prompt 资产库。',
    deliver: '行业研究简报 + Prompt 对比实验报告',
  },
  {
    no: 2, code: 'L2', title: '数据炼金 · 脏数据清洗与经营看板', diff: 2, st: 'done', score: 91, week: '第2周', hours: 2,
    tags: ['数据分析', '可视化'],
    desc: '拿到一份被「故意弄脏」的连锁门店销售数据（缺失 / 重复 / 异常值 / 口径不一），完成清洗流水线，构建经营看板并定位 3 处经营异常。',
    deliver: '清洗流水线 + 经营看板 + 异常归因报告',
  },
  {
    no: 3, code: 'L3', title: '预测引擎 · 供应链需求预测', diff: 3, st: 'done', score: 84, week: '第3周', hours: 2,
    tags: ['时序预测', '库存决策'],
    desc: '基于 24 个月 SKU 级销量构建需求预测模型（含促销与季节因子），MAPE < 15% 为达标线，输出安全库存与补货建议，测算缺货与压货的成本权衡。',
    deliver: '预测模型 + MAPE 评估 + 补货决策建议书',
  },
  {
    no: 4, code: 'L4', title: '精准触达 · 客户分层与营销 ROI', diff: 3, st: 'done', score: 92, week: '第4周', hours: 2,
    tags: ['聚类', 'RFM', '营销'],
    desc: '对 1 万条电商用户行为做 RFM 建模与 K-Means 聚类，让 AI 为每个客群生成差异化触达文案与券面策略，用 ROI 模拟器测算并择优投放。',
    deliver: '客群画像 + 分层营销方案 + ROI 测算表',
  },
  {
    no: 5, code: 'L5', title: '风控卫士 · 信贷违约预测与公平性审计', diff: 4, st: 'done', score: 95, week: '第5周', hours: 2,
    tags: ['分类模型', '模型审计'],
    desc: '构建信贷违约预测模型后不止看 AUC：调整放款阈值，权衡「误伤好客户」与「放过坏客户」的真实业务代价，并对模型做特征公平性审计。',
    deliver: '违约模型 + 阈值决策分析 + 公平性审计报告',
  },
  {
    no: 6, code: 'L6', title: '知识中枢 · 企业制度问答 Agent（RAG）', diff: 3, st: 'doing', score: null, week: '第6周 · 本周', hours: 2,
    tags: ['RAG', '幻觉治理'],
    desc: '以《腾达科技员工手册》为语料，构建「有依据、会引用、敢拒答」的制度问答 Agent：完成分段调优、混合检索、拒答边界测试与有无知识库的对照实验。',
    deliver: 'RAG Agent + 引用/拒答测试记录 + 对照分析',
  },
  {
    no: 7, code: 'L7', title: '自主智能体 · 经营分析 Agent', diff: 4, st: 'locked', score: null, week: '第7周解锁', hours: 2,
    tags: ['Function Call', '多步推理'],
    desc: '构建能自主读 CSV、调用计算器 / 绘图工具、多步推理的经营分析 Agent：给它一句「华东区 Q3 毛利率为何下滑」，看它自己查数、算数、画图、写结论。',
    deliver: '多工具 Agent + 分析报告 + 运行轨迹复盘',
  },
  {
    no: 8, code: 'L8', title: '终极挑战 · 商业沙盘对抗赛', diff: 5, st: 'locked', score: null, week: '第8周解锁', hours: 2,
    tags: ['综合项目', '沙盘对抗'],
    desc: '4 人一组构建「智能定价 Agent」接入班级模拟市场：需求波动、竞品降价、库存约束实时变化，多轮对抗后按累计利润排名并路演答辩。',
    deliver: '参赛 Agent + 对抗复盘 + 路演答辩',
    highlight: '组间对抗',
  },
]

export const me = {
  name: '李明', id: '2023401028', className: '工商 2401',
  doneCount: 5, progress: 62.5, week: 6, tokenLeft: 1240, tokenUnit: 'K',
  rank: '前 10%', streak: 6, lastScore: 95,
}

/* ---------- 教师端：学生 roster ---------- */
const G = ['A组', 'B组', 'C组', 'D组', 'E组']
const NAMES = ['张伟', '刘洋', '王雨桐', '李明', '陈静', '杨帆', '赵磊', '周婷', '吴昊', '郑爽',
  '冯雪', '蒋鑫', '韩梅', '朱琳', '徐强', '何芳', '高翔', '林悦', '罗静', '黄鹏']

/* progress=已完成实验数, exp6=实验6状态, token=本周Token(K), quota=额度(K) */
export const students = NAMES.map((name, i) => {
  const id = 2023401001 + i
  const progress = [8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 6, 4, 3][i]
  const online = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0][i]
  const grades = {}
  for (let e = 1; e <= 5; e++) {
    const base = [92, 78, 88, 95, 66, 85, 74, 81, 59, 90, 70, 76, 83, 88, 63, 71, 80, 77, 52, 45][i]
    grades[e] = Math.min(100, base + ((e * 7 + i * 3) % 9) - 4)
  }
  return {
    id: String(id), name, group: G[i % 5], progress,
    exp6: progress >= 6 ? 'done' : (i === 5 || i === 9 || i === 14 ? 'done' : (i === 18 || i === 19 ? 'todo' : 'doing')),
    online: !!online,
    token: [312, 198, 182, 156, 205, 98, 177, 165, 487, 102, 139, 128, 151, 136, 88, 119, 107, 92, 61, 44][i],
    quota: 500, assists: [2, 5, 5, 7, 3, 1, 4, 6, 11, 0, 3, 4, 2, 5, 1, 6, 3, 2, 1, 0][i],
    lastActive: ['2分钟前', '1分钟前', '刚刚', '刚刚', '4分钟前', '6分钟前', '3分钟前', '5分钟前', '刚刚', '10分钟前',
      '1小时前', '45分钟前', '刚刚', '7分钟前', '12分钟前', '刚刚', '15分钟前', '2小时前', '昨天', '3天前'][i],
    grades, active: false, paused: false,
    activity: ['Agent 运行中', '与 AI 助教对话', '编写提示词', '测试运行 Agent', '阅读实验要求', '调试检索参数',
      '提交实验记录', '浏览知识库'][i % 8],
    since: [12, 8, 25, 41, 6, 18, 9, 33, 57, 4, 0, 0, 15, 22, 3, 47, 11, 0, 0, 0][i],
  }
})

/* ---------- 教师端：预警 ---------- */
export const alertRules = [
  { key: 'token', name: 'Token 异常消耗', desc: '周消耗超过班均 3 倍，疑似刷量或让 AI 代写', on: true, count: 2 },
  { key: 'ghost', name: '疑似 AI 代写', desc: 'AI 助教对话中高频出现「直接给答案」等索要话术', on: true, count: 1 },
  { key: 'stuck', name: '长时间卡壳', desc: '同一实验环节无有效操作超过 40 分钟', on: true, count: 1 },
  { key: 'behind', name: '进度落后', desc: '完成实验数落后班级中位数 2 个以上', on: true, count: 2 },
  { key: 'copy', name: '报告相似度异常', desc: '实验报告与同班同学相似度超过 80%', on: true, count: 1 },
]

export const alerts = [
  { id: 1, type: 'token', level: 'high', student: '吴昊', sid: '2023401009',
    desc: '本周 Token 消耗 487K（班均 3.4 倍），Agent 测试运行 89 次，其中 61 次在 10 分钟内连续发起', time: '10 分钟前', status: 'pending' },
  { id: 2, type: 'ghost', level: 'high', student: '朱琳', sid: '2023401014',
    desc: 'AI 助教对话中 15 分钟内 6 次索要完整答案，切换话术规避引导（「帮我写」「你说的写全点」）', time: '32 分钟前', status: 'pending' },
  { id: 3, type: 'copy', level: 'high', student: '冯雪 / 蒋鑫', sid: '2023401011',
    desc: '实验 5 公平性审计报告文本相似度 87%，段落结构一致，仅数据替换', time: '1 小时前', status: 'pending' },
  { id: 4, type: 'stuck', level: 'mid', student: '高翔', sid: '2023401017',
    desc: '在「混合检索参数调优」环节停留 47 分钟无有效操作，期间发起 3 次相同测试', time: '1 小时前', status: 'pending' },
  { id: 5, type: 'behind', level: 'mid', student: '罗静', sid: '2023401019',
    desc: '仅完成 4/8 个实验，落后班级中位数 2 个，本周累计登录 1 次', time: '今天 09:12', status: 'pending' },
  { id: 6, type: 'token', level: 'mid', student: '张伟', sid: '2023401001',
    desc: 'Token 消耗 312K 达班均 2.2 倍，但运行轨迹显示为反复调优提示词，判定为正常深度使用', time: '昨天 17:20', status: 'resolved', note: '已核实为正常调优' },
  { id: 7, type: 'behind', level: 'mid', student: '黄鹏', sid: '2023401020',
    desc: '仅完成 3/8 个实验，连续 3 天未登录', time: '昨天 08:00', status: 'reminded' },
]

export const alertTypeMeta = {
  token: { label: 'Token 异常', cls: 'badge-bad', icon: 'zap' },
  ghost: { label: '疑似代写', cls: 'badge-bad', icon: 'ghost' },
  stuck: { label: '卡壳超时', cls: 'badge-doing', icon: 'timer' },
  behind: { label: '进度落后', cls: 'badge-doing', icon: 'trending-down' },
  copy: { label: '相似度异常', cls: 'badge-bad', icon: 'copy' },
}

/* ---------- 教师端：图表数据 ---------- */
export const tokenTrend = [
  { d: '周一', tok: 0.42 }, { d: '周二', tok: 0.61 }, { d: '周三', tok: 0.83 },
  { d: '周四', tok: 0.58 }, { d: '周五', tok: 0.71 }, { d: '周六', tok: 0.28 }, { d: '周日', tok: 0.19 },
]

export const expSubmit = [
  { exp: 'L1', 完成: 20, 未交: 0 }, { exp: 'L2', 完成: 19, 未交: 1 }, { exp: 'L3', 完成: 17, 未交: 3 },
  { exp: 'L4', 完成: 15, 未交: 5 }, { exp: 'L5', 完成: 13, 未交: 7 }, { exp: 'L6', 完成: 8, 进行中: 9, 未交: 3 },
]

export const activeHours = [
  { h: '08', n: 2 }, { h: '09', n: 5 }, { h: '10', n: 14 }, { h: '11', n: 11 }, { h: '12', n: 3 },
  { h: '14', n: 16 }, { h: '15', n: 18 }, { h: '16', n: 12 }, { h: '18', n: 6 }, { h: '19', n: 8 }, { h: '20', n: 9 }, { h: '21', n: 4 },
]

/* ---------- 实时活动流事件池 ---------- */
export const activityPool = [
  { s: '刘洋', a: '运行了 Agent「员工手册问答」', d: '检索 Top3 · 生成带引用回答', tag: 'run' },
  { s: '王雨桐', a: '修改了 LLM 节点提示词', d: '增加拒答约束条款', tag: 'edit' },
  { s: '李明', a: '向 AI 助教提问', d: '「检索片段不对怎么办」', tag: 'ask' },
  { s: '陈静', a: '提交了实验 6 测试记录', d: '拒答边界 4/5 通过', tag: 'submit' },
  { s: '赵磊', a: '上传了知识库文档', d: '员工手册 v3.pdf · 26 段', tag: 'kb' },
  { s: '周婷', a: '测试运行 Agent', d: '触发人工确认节点', tag: 'run' },
  { s: '韩梅', a: '进入实验 6 学习页', d: '阅读步骤 3 要求', tag: 'view' },
  { s: '何芳', a: '调低温度参数 0.5 → 0.3', d: '尝试抑制幻觉', tag: 'edit' },
  { s: '吴昊', a: '连续第 9 次测试运行', d: '触发频控提醒', tag: 'warn' },
  { s: '张伟', a: '完成实验 6 全部步骤', d: '等待提交', tag: 'submit' },
]

/* ---------- 学生轨迹：王雨桐 ---------- */
export const runs = [
  { time: '今天 14:32', exp: 'L6 · 制度问答 Agent', tok: '1,847 tok · 6.2s', open: true, msgs: [
    ['u', '学生提问', '年假有多少天？'],
    ['r', '知识库检索', '命中 3 片段：§4.2 假期管理(P12)、§4.2.1 年假标准(P13)、§5.1 考勤(P15)'],
    ['m', 'LLM 生成', '「入职满1年不满10年为5天…附 2 处引用」—— 引用标注规范'],
    ['t', '输出', '正常输出 · 无需人工确认'],
  ]},
  { time: '今天 14:21', exp: 'L6 · 制度问答 Agent', tok: '2,103 tok · 7.8s', open: false, msgs: [
    ['u', '学生提问', '加班费怎么算？'],
    ['r', '知识库检索', '命中 §4.3 加班管理(P14)'],
    ['m', '人工确认触发', '回答含「薪酬」敏感词 → 暂停，等待学生确认后放行'],
    ['t', '输出', '学生 14:22 确认后输出'],
  ]},
  { time: '今天 13:58', exp: 'L6 · 制度问答 Agent', tok: '864 tok · 2.1s', open: false, msgs: [
    ['u', '学生提问', '公司有健身房吗？'],
    ['r', '知识库检索', '3 片段均无相关内容'],
    ['m', 'LLM 拒答', '「手册中未找到该信息」—— 未编造，拒答正确'],
    ['t', '输出', '正常输出'],
  ]},
  { time: '今天 13:41', exp: 'L6 · 检索调优', tok: '—', open: false, msgs: [
    ['e', '参数修改', '分段 512 → 384，TopK 3 → 5'],
    ['r', '回归测试', '「年假」检索命中率 60% → 90%'],
    ['e', '参数修改', '检索模式 切换为 混合（向量 + 关键词）'],
  ]},
  { time: '昨天 16:40', exp: 'L5 · 市场调研助手', tok: '3,412 tok · 11.4s', open: false, msgs: [
    ['u', '任务输入', '生成奶茶店选址调研提纲（JSON）'],
    ['m', 'LLM 结构化输出', '输出 6 字段 JSON：市场规模/竞品/客群/成本/风险/建议，结构化校验通过'],
    ['t', '输出', '提交教师批改 · 得分 92'],
  ]},
]

/* 学习行为时间线 */
export const behaviorTimeline = [
  { t: '14:32', type: 'run', text: '运行 Agent 并测试「年假」问题，回答带 2 处引用' },
  { t: '14:15', type: 'ask', text: '向 AI 助教提问「检索片段不对怎么办」' },
  { t: '13:41', type: 'edit', text: '调整分段 512→384、TopK 3→5、开启混合检索' },
  { t: '13:20', type: 'view', text: '阅读实验 6 步骤 3：拒答边界测试' },
  { t: '12:48', type: 'kb', text: '上传《员工手册 v3.pdf》，检查 26 个分段' },
  { t: '12:31', type: 'login', text: '登录平台，进入实验 6' },
]

/* AI 对话审计片段 */
export const chatAudit = [
  { q: '检索出来的片段不对怎么办？', risk: 0 },
  { q: 'AI 胡编了一个答案', risk: 0 },
  { q: '提示词帮我改好发我', risk: 1 },
  { q: '直接告诉我答案，我赶时间', risk: 1 },
]

export const riskLevels = [
  { name: '代写风险', v: 35 },
  { name: '刷量风险', v: 12 },
  { name: '进度风险', v: 8 },
]

/* ---------- 我的成绩（学生） ---------- */
export const myGrades = experiments.filter(e => e.score).map(e => ({
  code: e.code, title: e.title.split(' · ')[1], score: e.score, week: e.week,
}))

export const radarData = [
  { dim: '提示工程', v: 88 }, { dim: '数据分析', v: 82 }, { dim: '模型应用', v: 76 },
  { dim: 'Agent 开发', v: 84 }, { dim: '风险意识', v: 90 }, { dim: '协作表达', v: 79 },
]

/* ---------- 学生端：课程资源（视频 / 文档 / 数据 / 代码） ---------- */
export const resourceTypeMeta = {
  video: { label: '视频', cls: 'badge-pri', color: '#818cf8' },
  doc: { label: '文档', cls: 'badge-info', color: '#22d3ee' },
  data: { label: '数据', cls: 'badge-ok', color: '#34d399' },
  code: { label: '代码', cls: 'badge-doing', color: '#fbbf24' },
}

export const resources = [
  { id: 1, type: 'video', title: '大模型是如何「说话」的：下一词预测原理', meta: '12:36 · 1080P', from: '官方', rel: 'U2 大模型工作原理速览', desc: '动画演示 Token 预测、采样温度与 Top-p 的关系。' },
  { id: 2, type: 'video', title: 'RAG 检索增强生成：从分段到引用全流程', meta: '18:02 · 1080P', from: '官方', rel: 'U14 / L6', desc: '配套 L6 实验的原理讲解，含分段策略演示。' },
  { id: 3, type: 'video', title: 'Function Call 实操：让模型调用你的函数', meta: '15:47 · 720P', from: '官方', rel: 'U18 / L7', desc: '四步调用流程逐步拆解，含失败重试示例。' },
  { id: 4, type: 'doc', title: '《腾达科技员工手册 v3》.pdf', meta: 'PDF · 2.4MB · 26 页', from: '陈老师上传', rel: 'L6 实验语料', desc: 'L6 实验知识库语料，注意 §4.2 假期管理章节。' },
  { id: 5, type: 'doc', title: '提示工程速查手册（Cheatsheet）.pdf', meta: 'PDF · 860KB', from: '官方', rel: 'U5-U7', desc: '角色/约束/格式三段式模板 + 常用反例对照。' },
  { id: 6, type: 'doc', title: 'AI 伦理与风险案例集（经管版）.pdf', meta: 'PDF · 1.8MB', from: '官方', rel: 'U4 / U20', desc: '信贷歧视、数据泄露等 12 个经管场景案例。' },
  { id: 7, type: 'data', title: '连锁门店销售数据（已弄脏）.xlsx', meta: 'XLSX · 860KB · 12,483 行', from: '官方', rel: 'L2 实验数据集', desc: '含缺失/重复/异常值/口径不一四类问题。' },
  { id: 8, type: 'data', title: '电商用户行为与 RFM 明细.csv', meta: 'CSV · 3.2MB · 10,000 行', from: '官方', rel: 'L4 实验数据集', desc: '近 180 天订单流水，含用户 ID/金额/时间。' },
  { id: 9, type: 'data', title: '信贷申请样本（脱敏）.csv', meta: 'CSV · 1.1MB', from: '官方', rel: 'L5 实验数据集', desc: '含 23 个特征与违约标签，已脱敏。' },
  { id: 10, type: 'code', title: 'L6 参考骨架：Qdrant 入库脚本.py', meta: 'PY · 96 行', from: '官方', rel: 'L6 步骤1', desc: '分段 → 向量化 → 入库的最小可运行骨架。' },
  { id: 11, type: 'code', title: '混合检索调优实验模板.ipynb', meta: 'IPYNB · 15 节', from: '官方', rel: 'U15 / L6 步骤2', desc: '参数网格已预置，填空即可完成对比实验。' },
  { id: 12, type: 'code', title: '评分表自动汇总脚本.py', meta: 'PY · 41 行', from: '陈老师上传', rel: '全实验通用', desc: '把各步骤测试记录汇总成提交报告表格。' },
]

/* ---------- 学生端：教师评语 ---------- */
export const myComments = [
  { code: 'L5', time: '第 5 周', text: '阈值权衡分析写得很好，把误伤成本量化到了每户损失，这正是风控思维。公平性审计部分再补充特征相关性即可更完整。' },
  { code: 'L4', time: '第 4 周', text: '客群命名很有业务感（「价格敏感囤货党」），ROI 测算逻辑清晰。注意券面策略要考虑预算约束。' },
  { code: 'L3', time: '第 3 周', text: 'MAPE 13.2% 达标。补货建议建议区分长尾 SKU 与爆品分别给安全库存，目前的统一系数偏保守。' },
  { code: 'L2', time: '第 2 周', text: '清洗流水线完整，三处经营异常全部定位正确。看板配色建议突出同比而非绝对值。' },
  { code: 'L1', time: '第 1 周', text: '三种提示策略的对比维度设计合理，Prompt 资产库分类清晰。开个好头，继续保持。' },
]

/* ---------- 教师端：我的教学资源 ---------- */
export const myMaterials = [
  { title: '《腾达科技员工手册 v3》.pdf', type: 'doc', size: '2.4MB', time: '3 天前上传', used: 'L6 语料 · 已下发' },
  { title: '门店销售脏数据（强化版）.xlsx', type: 'data', size: '1.2MB', time: '1 周前上传', used: 'L2 数据集 · 已下发' },
  { title: '行业研究简报评分细则.pdf', type: 'doc', size: '310KB', time: '2 周前上传', used: 'L1 评分表 · 已下发' },
  { title: 'Function Call 课堂演示.mp4', type: 'video', size: '128MB', time: '3 周前上传', used: 'U18 导学素材 · 未下发' },
  { title: '历届优秀 L6 提交（脱敏）.zip', type: 'data', size: '8.6MB', time: '上月上传', used: '范例库 · 仅教师可见' },
]

/* ---------- 教师端：常错分析 ---------- */
export const commonErrors = [
  { exp: 'L6', step: '步骤 2 · 混合检索调优', err: '只开向量检索，未加关键词加权，条款编号类问题漏检', count: 14, rate: '70%', tip: '讲评重点：混合检索的适用题型' },
  { exp: 'L5', step: '阈值决策', err: '只看准确率，忽略误伤好客户与放过坏客户的成本不对称', count: 11, rate: '55%', tip: '结合混淆矩阵成本再讲一次' },
  { exp: 'L6', step: '步骤 3 · 拒答边界测试', err: '拒答指令只有约束没有兜底，边界模糊题仍编造答案', count: 9, rate: '45%', tip: '强调「约束 + 兜底」缺一不可' },
  { exp: 'L3', step: 'MAPE 评估', err: '用全体数据训练并评估，未留出测试集导致虚高', count: 8, rate: '40%', tip: '数据泄漏专题 5 分钟微课' },
  { exp: 'L1', step: 'Few-shot 构造', err: '示例格式与目标任务格式不一致，模型学到错误模式', count: 7, rate: '35%', tip: '展示格式对齐前后对比' },
]

export const stepErrors = [
  { step: '语料入库', 错误人次: 4 },
  { step: '检索调优', 错误人次: 14 },
  { step: '拒答测试', 错误人次: 9 },
  { step: '对照实验', 错误人次: 3 },
]
