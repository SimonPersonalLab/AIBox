/* ============================================================
 * labL1.js — L1 商业洞察 · AI 行业研究工作台
 * 对比 Zero-shot / Few-shot / CoT 三种提示策略，沉淀 Prompt 资产。
 * ============================================================ */

export const LAB_L1 = {
  id: 'L1',
  title: '商业洞察 · AI 行业研究工作台',
  subtitle: '提示策略对比 · 约 2 学时 · 难度 2/5',
  cells: [
    /* ---------- 实验介绍 ---------- */
    {
      id: 'm1',
      type: 'markdown',
      blocks: [
        { h: '实验 Notebook · L1 商业洞察' },
        { p: '围绕「国产 AI 算力行业」研究课题，分别用三种提示策略让模型产出结构化研究简报，量化对比输出质量，并把表现好的提示词沉淀为可复用资产。' },
        {
          concept:
            'Zero-shot 直接提问；Few-shot 先给示例再提问；CoT 要求模型先推理再给结论，复杂任务上更稳。',
        },
        { expected: ['三种策略各运行一次并记录耗时与 Token', '一张质量对比表和一张综合得分图', '一份可复用的 Prompt 资产库'] },
      ],
    },

    /* ---------- 步骤一 ---------- */
    {
      id: 'm_s1',
      type: 'markdown',
      blocks: [
        { h: '步骤一 · Zero-shot 直接提问' },
        { p: '不带任何示例，直接要求模型按 JSON 结构输出简报，作为基线结果。' },
      ],
    },
    {
      id: 'c1',
      type: 'code',
      stepTitle: '步骤一 · Zero-shot 直接提问',
      stepDesc: '基线提示词，观察模型在无引导时的输出质量。',
      source:
        '# 三引号保存多行提示词\n' +
        'prompt = """\n' +
        '你是行业研究员，请输出国产 AI 算力行业简报，\n' +
        '包含市场规模、主要厂商、风险三个字段，输出 JSON。\n' +
        '"""\n' +
        'resp = llm.chat(prompt)   # 调用大模型',
      steps: [
        {
          kind: 'tool',
          name: 'llm.chat',
          params: { strategy: 'zero-shot', tokens_in: 62, temperature: 0.7 },
          returns: { tokens_out: 148, format: 'JSON' },
          latency: 860,
        },
        {
          kind: 'result',
          payload: {
            kind: 'text',
            value:
              '{\n  "市场规模": "2026 年约 3,200 亿元",\n  "主要厂商": ["华为", "寒武纪", "海光"],\n  "风险": "高端芯片供应受限"\n}',
          },
        },
        { kind: 'log', level: 'warn', text: '风险字段只有一句话，分析深度不足', delay: 180 },
      ],
    },

    /* ---------- 步骤二 ---------- */
    {
      id: 'm_s2',
      type: 'markdown',
      blocks: [
        { h: '步骤二 · Few-shot 给示例' },
        { p: '在提示词前先放两个标准示例，模型会模仿示例的格式与详细度。' },
      ],
    },
    {
      id: 'c2',
      type: 'code',
      stepTitle: '步骤二 · Few-shot 给示例',
      stepDesc: '用 2 个示例约束输出格式，检查风险字段是否更完整。',
      source:
        '# 先给示例，再给真正的问题\n' +
        'prompt = """\n' +
        '示例1：{行业: "新能源", 风险: "补贴退坡, 产能过剩"}\n' +
        '示例2：{行业: "机器人", 风险: "核心部件依赖进口"}\n' +
        '问题：国产 AI 算力行业，按同样格式输出。\n' +
        '"""\n' +
        'resp = llm.chat(prompt)',
      steps: [
        {
          kind: 'tool',
          name: 'llm.chat',
          params: { strategy: 'few-shot', shots: 2, tokens_in: 134 },
          returns: { tokens_out: 172, format: 'JSON' },
          latency: 940,
        },
        {
          kind: 'result',
          payload: {
            kind: 'text',
            value:
              '{\n  "行业": "AI 算力",\n  "风险": "高端芯片供应受限, 算力价格战, 电力配套不足"\n}',
          },
        },
        { kind: 'log', level: 'info', text: '格式稳定，风险字段从 1 条扩展到 3 条', delay: 160 },
      ],
    },

    /* ---------- 步骤三 ---------- */
    {
      id: 'm_s3',
      type: 'markdown',
      blocks: [
        { h: '步骤三 · CoT 思维链' },
        { p: '要求模型先从政策、供需、技术三个角度分步分析，再给结论。' },
      ],
    },
    {
      id: 'c3',
      type: 'code',
      stepTitle: '步骤三 · CoT 思维链',
      stepDesc: '加入推理指令，观察推理过程对结论质量的提升。',
      source:
        '# 关键指令：先分析，再给结论\n' +
        'prompt = """\n' +
        '请先从政策、供需、技术三个角度逐步分析，\n' +
        '再给出国产 AI 算力行业的结论与风险，输出 JSON。\n' +
        '"""\n' +
        'resp = llm.chat(prompt)',
      steps: [
        { kind: 'progress', label: '模型正在分步推理', ms: 1200 },
        {
          kind: 'tool',
          name: 'llm.chat',
          params: { strategy: 'cot', tokens_in: 78 },
          returns: { tokens_out: 286, reasoning: '完整' },
          latency: 1480,
        },
        {
          kind: 'result',
          payload: {
            kind: 'text',
            value:
              '{\n  "推理": "政策支持明确; 需求侧大模型训练旺盛; 先进制程受限",\n  "结论": "行业中期向好，短期关注供给瓶颈",\n  "风险": "芯片, 价格战, 电力, 合规"\n}',
          },
        },
      ],
    },

    /* ---------- 步骤四 ---------- */
    {
      id: 'm_s4',
      type: 'markdown',
      blocks: [
        { h: '步骤四 · 三种策略质量评分' },
        { p: '从格式合规、信息完整、推理深度、耗时四个维度统一打分（满分 5 分）。' },
      ],
    },
    {
      id: 'c4',
      type: 'code',
      stepTitle: '步骤四 · 三种策略质量评分',
      stepDesc: '统一口径打分，横向对比三种策略。',
      source:
        '# 汇总三种策略的评分\n' +
        'scores = compare(\n' +
        '    ["zero_shot", "few_shot", "cot"],\n' +
        '    metrics=["格式", "完整度", "深度"]\n' +
        ')\n' +
        'scores',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['策略', '格式合规', '信息完整', '推理深度', '耗时(ms)'],
            rows: [
              ['zero-shot', '3.5', '3.0', '2.5', '860'],
              ['few-shot', '4.5', '4.0', '3.0', '940'],
              ['cot', '4.5', '4.5', '4.8', '1480'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤五 ---------- */
    {
      id: 'm_s5',
      type: 'markdown',
      blocks: [
        { h: '步骤五 · 沉淀 Prompt 资产库' },
        { p: '把表现最好的提示词按场景命名保存，后续同类任务直接调用，不再重复调参。' },
      ],
    },
    {
      id: 'c5',
      type: 'code',
      stepTitle: '步骤五 · 沉淀 Prompt 资产库',
      stepDesc: '保存最优提示词并输出综合得分图。',
      source:
        '# 按场景命名保存最优提示词\n' +
        'prompt_lib.save(\n' +
        '    name="行业研究_结构化简报",\n' +
        '    best=prompt_cot\n' +
        ')',
      steps: [
        {
          kind: 'tool',
          name: 'prompt_lib.save',
          params: { name: '行业研究_结构化简报', version: 'v1' },
          returns: { saved: true, reusable: true },
          latency: 210,
        },
        {
          kind: 'result',
          payload: {
            kind: 'bar',
            title: '综合得分对比（5 分制）',
            labels: ['zero-shot', 'few-shot', 'cot'],
            series: [{ name: '综合得分', data: [3.0, 3.8, 4.6] }],
          },
        },
      ],
    },

    /* ---------- 实验结论 ---------- */
    {
      id: 'm6',
      type: 'markdown',
      blocks: [
        { h: '实验结论' },
        {
          list: [
            '简单格式化任务用 Few-shot 性价比最高，复杂分析任务选 CoT',
            'Zero-shot 适合作为基线，不直接用于正式产出',
            '最优提示词已存入资产库，可在后续实验中直接调用',
          ],
        },
        { callout: '以上输出均为前端模拟结果，正式版由盒子内的模型服务返回真实数据。' },
      ],
    },
  ],
}
