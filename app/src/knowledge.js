/* ================= 知识单元库 / 图谱 / 课程包（组合式课程平台） ================= */

/* ---------- 六大领域 ---------- */
export const domains = [
  { key: 'base', name: 'AI 认知基础', color: '#22d3ee', desc: '这门课的地基：AI 能力边界、原理、成本与伦理' },
  { key: 'prompt', name: '提示工程', color: '#818cf8', desc: '把需求翻译成模型听得懂的语言' },
  { key: 'data', name: '数据分析', color: '#38bdf8', desc: '脏数据到经营洞察的完整链路' },
  { key: 'ml', name: '机器学习', color: '#a78bfa', desc: '预测、分群与决策的模型方法' },
  { key: 'rag', name: 'RAG 知识库', color: '#34d399', desc: '让 AI 掌握企业私域知识' },
  { key: 'agent', name: 'Agent 开发', color: '#fbbf24', desc: '从工作流到自主智能体' },
]

/* ---------- 知识单元（最小学习单元） ---------- */
/* type: concept 概念 | method 方法 | tool 工具 | ethic 伦理
   status: mastered 已掌握 | learning 学习中 | available 可学 | locked 缺前置
   inPack: 是否在老师下发的课程包内; extra: 自主探索解锁 */
export const units = [
  // AI 认知基础
  { id: 'u1', dom: 'base', title: 'AI 能做什么，不能做什么', type: 'concept', min: 8, x: 70, y: 60, deps: [], status: 'mastered', inPack: true, mastery: 100 },
  { id: 'u2', dom: 'base', title: '大模型工作原理速览', type: 'concept', min: 12, x: 70, y: 150, deps: [], status: 'mastered', inPack: true, mastery: 95 },
  { id: 'u3', dom: 'base', title: 'Token 与调用成本', type: 'concept', min: 6, x: 70, y: 240, deps: ['u2'], status: 'mastered', inPack: true, mastery: 92 },
  { id: 'u4', dom: 'base', title: 'AI 伦理与风险地图', type: 'ethic', min: 10, x: 70, y: 330, deps: [], status: 'mastered', inPack: true, mastery: 90 },
  // 提示工程
  { id: 'u5', dom: 'prompt', title: '提示词的基本结构', type: 'method', min: 10, x: 240, y: 105, deps: ['u1'], status: 'mastered', inPack: true, mastery: 96 },
  { id: 'u6', dom: 'prompt', title: 'Few-shot 与思维链', type: 'method', min: 12, x: 240, y: 195, deps: ['u5'], status: 'mastered', inPack: true, mastery: 88 },
  { id: 'u7', dom: 'prompt', title: '结构化输出控制', type: 'method', min: 10, x: 240, y: 285, deps: ['u6'], status: 'mastered', inPack: true, mastery: 85 },
  // 数据分析
  { id: 'u8', dom: 'data', title: '数据清洗要点', type: 'method', min: 12, x: 410, y: 60, deps: ['u3'], status: 'mastered', inPack: true, mastery: 91 },
  { id: 'u9', dom: 'data', title: '用 AI 做可视化', type: 'tool', min: 10, x: 410, y: 150, deps: ['u8'], status: 'mastered', inPack: true, mastery: 87 },
  { id: 'u10', dom: 'data', title: '从数据到归因', type: 'method', min: 12, x: 410, y: 240, deps: ['u9'], status: 'learning', inPack: true, mastery: 45 },
  // 机器学习
  { id: 'u11', dom: 'ml', title: '预测与评价指标', type: 'concept', min: 12, x: 580, y: 105, deps: ['u2'], status: 'mastered', inPack: true, mastery: 84 },
  { id: 'u12', dom: 'ml', title: '聚类与客群分群', type: 'method', min: 12, x: 580, y: 195, deps: ['u11'], status: 'mastered', inPack: true, mastery: 92 },
  { id: 'u13', dom: 'ml', title: '分类与阈值决策', type: 'method', min: 14, x: 580, y: 285, deps: ['u12'], status: 'mastered', inPack: true, mastery: 95 },
  // RAG
  { id: 'u14', dom: 'rag', title: 'RAG 原理：检索增强生成', type: 'concept', min: 10, x: 750, y: 60, deps: ['u2'], status: 'mastered', inPack: true, mastery: 90 },
  { id: 'u15', dom: 'rag', title: '分段与向量检索调优', type: 'method', min: 12, x: 750, y: 150, deps: ['u14'], status: 'learning', inPack: true, mastery: 60 },
  { id: 'u16', dom: 'rag', title: '幻觉治理与拒答设计', type: 'method', min: 12, x: 750, y: 240, deps: ['u15'], status: 'available', inPack: true, mastery: 0 },
  // Agent
  { id: 'u17', dom: 'agent', title: 'Agent 与工作流编排', type: 'concept', min: 10, x: 920, y: 105, deps: ['u7'], status: 'available', inPack: true, mastery: 0 },
  { id: 'u18', dom: 'agent', title: 'Function Call 规范', type: 'method', min: 12, x: 920, y: 195, deps: ['u17'], status: 'locked', inPack: true, mastery: 0 },
  { id: 'u19', dom: 'agent', title: '多步推理与评估', type: 'method', min: 14, x: 920, y: 285, deps: ['u18'], status: 'locked', inPack: false, mastery: 0, extra: true },
  { id: 'u20', dom: 'agent', title: '上线与安全护栏', type: 'ethic', min: 10, x: 920, y: 375, deps: ['u19', 'u4'], status: 'locked', inPack: false, mastery: 0, extra: true },
]

export const unitById = id => units.find(u => u.id === id)
export const typeMeta = {
  concept: { label: '概念', cls: 'badge-info' },
  method: { label: '方法', cls: 'badge-pri' },
  tool: { label: '工具', cls: 'badge-ok' },
  ethic: { label: '伦理', cls: 'badge-doing' },
}
export const statusMeta = {
  mastered: { label: '已掌握', dot: '#34d399', ring: 'ring-emerald-400/40' },
  learning: { label: '学习中', dot: '#fbbf24', ring: 'ring-amber-400/50' },
  available: { label: '可开始', dot: '#818cf8', ring: 'ring-indigo-400/50' },
  locked: { label: '缺前置', dot: '#5b5f73', ring: 'ring-white/15' },
}

/* 单元学习内容 */
/* u17/u18/u20 内容摘编自 Microsoft《AI Agents for Beginners》官方中文翻译（zh-CN，MIT License）
   https://github.com/microsoft/ai-agents-for-beginners — 对应课程：03 代理性设计原则 / 04 工具使用设计模式 / 06 构建可信赖的 AI 代理 */
export const unitContent = {
  u15: {
    intro: '检索质量决定 RAG 上限。本单元学会用分段策略和 TopK 把「该检索到的」都检索到。',
    points: [
      { t: '分段不是越细越好', d: '384 token 左右是平衡点：太碎丢上下文，太长稀释相关性。关键是让「一个完整制度条款」落在同一段。' },
      { t: '三种检索模式', d: '纯向量（语义相近）/ 纯关键词（术语精确）/ 混合（向量 + BM25 加权）。制度条款编号类问题靠关键词，口语化提问靠向量。' },
      { t: 'TopK 的取舍', d: 'K 大召回全但噪声多、Token 贵；K 小省钱但漏检。用回归问题集（年假 / 报销 / 加班）逐档测命中率再定。' },
    ],
    practice: '动手：把「假期管理」一节手动设为独立分段，TopK 从 1 → 5 逐档跑，记录「年假」问题的命中率变化。',
    next: ['u16'],
  },
  u16: {
    intro: '敢说「不知道」的 AI 才敢用。本单元学习拒答边界的设计方法，让幻觉无处藏身。',
    points: [
      { t: '拒答指令写法', d: '「仅根据【检索内容】回答；检索内容中没有依据时，明确回答手册中未找到该信息，禁止编造」——约束 + 兜底缺一不可。' },
      { t: '边界测试集', d: '准备 3 类用例：手册内有答案 / 手册内无答案（健身房）/ 边界模糊（跨章节组合）。第三类最容易翻车。' },
      { t: '引用即证据', d: '要求逐条标注来源章节（如 §4.2）。引用既能帮用户核查，也是评估幻觉率的抓手。' },
    ],
    practice: '思考：如果检索命中了相似但过期的制度版本，拒答指令挡得住吗？该怎么设计版本过滤？',
    next: ['u17'],
  },
  u19: {
    intro: '让 Agent 自己拆步骤、自己检查自己。这是从「工具」到「助手」的分水岭。',
    points: [
      { t: 'ReAct 循环', d: 'Reason → Act → Observe 循环推进，每步把观察结果写回上下文，避免长任务遗忘。' },
      { t: '自我评估节点', d: '在输出前插入一个「审查员」节点，用另一段提示词检查结论是否有数据支撑，不通过则回退重做。' },
      { t: '轨迹即评分', d: '多步任务的正确率要看逐步轨迹，只看最终答案会漏掉「碰巧对」的情况。' },
    ],
    practice: '观察 L7 实验的运行轨迹：Agent 查数 → 算数 → 画图 → 写结论，找出它可以被砍掉的冗余步骤。',
    next: ['u20'],
  },
  /* ← 《AI Agents for Beginners》第 03 课「AI 代理性设计原则」官方中文翻译 */
  u17: {
    intro: '有许多方法可以思考构建 AI 代理系统。本单元学习以人为中心的代理性设计原则——一般而言，代理应当扩展和放大人类的能力、弥补知识空白、促进并支持协作。',
    points: [
      { t: '连接，而不是替代', d: '帮助将人们与其他人、事件和可操作的知识连接起来，以促进协作与联系。代理将人们拉得更近，它们不旨在取代或贬低人。' },
      { t: '易于访问但有时隐形', d: '代理在后台运行，仅在相关且合适时提醒我们；支持多模态输入与输出，可根据对用户需求的感知，在前台和后台、主动与被动之间无缝切换。' },
      { t: '三条实施指南：透明 · 控制 · 一致', d: '透明性——告知用户 AI 的参与方式及如何反馈；控制权——用户可自定义偏好，并拥有「忘记」能力；一致性——跨设备提供一致的多模态体验，尽量降低认知负担。' },
    ],
    practice: '思考：参照课程中「设计一个旅行代理」的案例，为经管课堂设计一个「行业研究代理」：分别写出它如何落实透明性、控制权与一致性三条指南。',
    next: ['u18'],
  },
  /* ← 《AI Agents for Beginners》第 04 课「工具使用设计模式」官方中文翻译 */
  u18: {
    intro: '工具允许 AI 代理具备更广泛的能力——代理不再局限于执行有限的一组动作，通过添加工具，现在可以执行更广泛的操作。本单元掌握函数调用（Function Call）的规范与流程。',
    points: [
      { t: '什么是工具使用设计模式', d: '工具是代理执行动作时可调用的代码：可以是简单的函数（如计算器），也可以是对第三方服务的 API 调用（如股票价格查询、天气预报）。工具被设计为响应「模型生成的函数调用」被代理执行。' },
      { t: '六个关键构建块', d: '函数/工具模式（Schema：函数名、用途、参数与预期输出的详细定义）→ 函数执行逻辑 → 消息处理系统 → 工具集成框架 → 错误处理与校验 → 状态管理。' },
      { t: '函数调用四步流程', d: '把函数描述模式连同用户请求发给模型 → 模型返回函数名和参数（而非最终答案）→ 执行函数并把结果写回消息 → 再次调用模型得到最终回应。开发者需要三样东西：支持函数调用的模型、函数描述模式、函数代码实现。' },
    ],
    practice: '动手：模仿课程「获取城市当前时间」的示例，为 L7 经营分析 Agent 设计 fetch_sales_data 工具的模式（函数名、描述、参数），并思考：为什么要给数据库只分配只读（SELECT）角色？',
    next: ['u19'],
  },
  /* ← 《AI Agents for Beginners》第 06 课「构建可信赖的 AI 代理」官方中文翻译 */
  u20: {
    intro: '构建可信赖的 AI 代理需要精心设计、强健的安全措施和持续迭代：既要搭好系统消息框架，也要识别威胁并应用缓解策略，还要引入人机协作。',
    points: [
      { t: '系统消息框架', d: '元系统消息（模板化批量生成代理的系统提示）+ 基本提示（角色、任务、职责），再持续迭代改进。对 AI 代理而言，系统提示比普通 LLM 应用更重要，因为代理需要极其具体的指令才能完成设计任务。' },
      { t: '五类威胁与缓解', d: '任务和指令攻击——输入过滤、限制对话轮数；访问关键系统——按需授权、身份验证与访问控制；资源和服务过载——限制请求次数；知识库投毒——定期验证数据、仅可信人员可更改；级联错误——在 Docker 等受限环境中执行，并建立回退机制与重试逻辑。' },
      { t: '人机协作', d: '允许用户在运行中向代理提供反馈，通过批准或终止运行过程进行交互——用户本质上充当了多代理系统中的一个代理。' },
    ],
    practice: '对照 L8 商业沙盘：定价 Agent 接入模拟市场前，列出它可能遭遇的五类威胁并各配一条缓解措施，再设计一个人机协作审批点（什么情况下必须由人来批准）。',
    next: [],
  },
}

/* ---------- 实验库（标注所需知识单元） ---------- */
export const campusRagLabCopy = Object.freeze({
  title: '知识库 · 校园问答 Agent（RAG）',
  desc: '以《2026 校园教务与图书馆服务手册》为语料，构建「有依据、会引用、敢拒答」的校园问答 Agent：完成切片调优、向量检索、拒答边界测试与自定义节点实操。',
})

export const labs = [
  { no: 1, code: 'L1', title: '商业洞察 · AI 行业研究工作台', diff: 2, hours: 2, tags: ['提示工程', '结构化输出'], requires: ['u6'],
    desc: '分别用 Zero-shot / Few-shot / CoT 三种提示策略产出结构化研究简报，量化对比输出质量，沉淀 Prompt 资产库。' },
  { no: 2, code: 'L2', title: '数据炼金 · 脏数据清洗与经营看板', diff: 2, hours: 2, tags: ['数据分析', '可视化'], requires: ['u8'],
    desc: '被「故意弄脏」的连锁门店销售数据：完成清洗流水线，构建经营看板并定位 3 处经营异常。' },
  { no: 3, code: 'L3', title: '预测引擎 · 供应链需求预测', diff: 3, hours: 2, tags: ['时序预测', '库存决策'], requires: ['u11'],
    desc: '24 个月 SKU 级销量构建预测模型，MAPE < 15% 达标，输出安全库存与补货建议。' },
  { no: 4, code: 'L4', title: '精准触达 · 客户分层与营销 ROI', diff: 3, hours: 2, tags: ['聚类', 'RFM', '营销'], requires: ['u12'],
    desc: 'RFM 建模 + K-Means 聚类，AI 生成分层触达文案，用 ROI 模拟器测算并择优。' },
  { no: 5, code: 'L5', title: '风控卫士 · 信贷违约预测与公平性审计', diff: 4, hours: 2, tags: ['分类模型', '模型审计'], requires: ['u13', 'u4'],
    desc: '构建违约模型后调整放款阈值，权衡误伤与放过的业务代价，完成特征公平性审计。' },
  { no: 6, code: 'L6', ...campusRagLabCopy, diff: 3, hours: 2, tags: ['RAG', '幻觉治理'], requires: ['u15', 'u16'] },
  { no: 7, code: 'L7', title: '自主智能体 · 经营分析 Agent', diff: 4, hours: 2, tags: ['Function Call', '多步推理'], requires: ['u18'],
    desc: '构建能读 CSV、调工具、多步推理的 Agent：一句「华东区 Q3 毛利率为何下滑」，它自己查数算数画图写结论。' },
  { no: 8, code: 'L8', title: '终极挑战 · 商业沙盘对抗赛', diff: 5, hours: 2, tags: ['综合项目', '沙盘对抗'], requires: ['u19', 'u20'],
    desc: '4 人一组构建智能定价 Agent 接入模拟市场，多轮对抗按累计利润排名并路演答辩。' },
]

/* ---------- 官方模板 ---------- */
export const templates = [
  { name: '经管通识 · 完整版', hours: 16, units: 20, labs: 8, note: '全领域覆盖，适合 16 学时必修课' },
  { name: '营销专题 · 精简版', hours: 8, units: 9, labs: 3, note: '提示工程 + 聚类 + L1/L4，适合营销系工作坊' },
  { name: '金融专题 · 精简版', hours: 8, units: 10, labs: 3, note: '预测 + 分类 + L3/L5，适合金融系短训' },
]

/* ---------- 当前课程包（陈老师组合下发） ---------- */
export const coursePack = {
  name: '经管智能应用 · 进阶版',
  teacher: '陈老师',
  className: '工商 2401',
  fromTemplate: '经管通识 · 完整版（已调整：暂缓 U19/U20 与 L7/L8）',
  units: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14', 'u15', 'u16', 'u17', 'u18'],
  labs: [1, 2, 3, 4, 5, 6],
}

/* 学生：本周任务与自主探索 */
export const myWeek = {
  units: ['u15', 'u16'],
  labs: [6],
  tip: '完成 U16 后，L6 实验的拒答边界测试会轻松很多',
}

export const explore = {
  recommend: ['u19'],
  reason: '老师虽暂缓该单元，但你可以自主探索：前置链只剩 U17（现在就能开始），且你的 Agent 领域掌握率全班第一',
}
