/* ============================================================
 * labL6.js — L6 知识中枢 · 企业制度问答 Agent（RAG）
 * 以《员工手册》为语料，构建有依据、会引用、敢拒答的问答 Agent。
 * ============================================================ */

export const LAB_L6 = {
  id: 'L6',
  title: '知识中枢 · 企业制度问答 Agent',
  subtitle: 'RAG 幻觉治理 · 约 2 学时 · 难度 3/5',
  cells: [
    /* ---------- 实验介绍 ---------- */
    {
      id: 'm1',
      type: 'markdown',
      blocks: [
        { h: '实验 Notebook · L6 知识中枢' },
        { p: '把《员工手册》切分、入库，构建检索增强问答：回答必须引用手册章节，手册里没有依据时明确拒答。' },
        {
          concept:
            'RAG 先检索再生成：检索把相关段落喂给模型，模型只依据这些段落回答，从源头降低幻觉。',
        },
        { expected: ['完成文档切分与向量入库', '带引用的问答结果', '无依据问题的拒答测试通过'] },
      ],
    },

    /* ---------- 步骤一 ---------- */
    {
      id: 'm_s1',
      type: 'markdown',
      blocks: [
        { h: '步骤一 · 加载员工手册' },
        { p: '读取手册全文，按章节结构解析，确认共 8 章、42 个条款。' },
      ],
    },
    {
      id: 'c1',
      type: 'code',
      stepTitle: '步骤一 · 加载员工手册',
      stepDesc: '解析文档并统计章节。',
      source:
        '# 加载手册文档\n' +
        'docs = load_doc("员工手册.pdf")\n' +
        'print("章节数：", docs.chapters)\n' +
        'docs.toc()',
      steps: [
        { kind: 'progress', label: '正在解析 员工手册.pdf', ms: 900 },
        {
          kind: 'tool',
          name: 'load_doc',
          params: { file: '员工手册.pdf' },
          returns: { chapters: 8, clauses: 42, pages: 36 },
          latency: 520,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['章节', '条款数'],
            rows: [
              ['第1章 考勤', '6'],
              ['第2章 假期', '9'],
              ['第3章 报销', '7'],
              ['第4章 福利', '5'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤二 ---------- */
    {
      id: 'm_s2',
      type: 'markdown',
      blocks: [
        { h: '步骤二 · 分段切分' },
        { p: '按条款边界切分，每段控制在 384 token 左右，保证一个完整条款不被拆断。' },
      ],
    },
    {
      id: 'c2',
      type: 'code',
      stepTitle: '步骤二 · 分段切分',
      stepDesc: '切分并检查每段长度。',
      source:
        '# 按条款边界切分\n' +
        'chunks = split_doc(\n' +
        '    docs, max_tokens=384, by="条款"\n' +
        ')\n' +
        'print("分段数：", len(chunks))',
      steps: [
        {
          kind: 'tool',
          name: 'split_doc',
          params: { max_tokens: 384, strategy: '条款边界' },
          returns: { chunks: 48, overlong: 0 },
          latency: 380,
        },
        { kind: 'log', level: 'info', text: '48 个分段，无超长段落，条款边界完整', delay: 160 },
      ],
    },

    /* ---------- 步骤三 ---------- */
    {
      id: 'm_s3',
      type: 'markdown',
      blocks: [
        { h: '步骤三 · 向量化入库' },
        { p: '为每个分段生成向量，存入向量库并建立索引。' },
      ],
    },
    {
      id: 'c3',
      type: 'code',
      stepTitle: '步骤三 · 向量化入库',
      stepDesc: '生成 embedding 并写入向量库。',
      source:
        '# 生成向量并入库\n' +
        'vectors = embed_model.encode(chunks)\n' +
        'vector_db.add(vectors, metadata=chunks.meta)',
      steps: [
        { kind: 'progress', label: '正在生成向量', ms: 1200 },
        {
          kind: 'tool',
          name: 'embed / vector_db.add',
          params: { dim: 1024, index: 'HNSW' },
          returns: { indexed: 48, duplicates: 0 },
          latency: 860,
        },
      ],
    },

    /* ---------- 步骤四 ---------- */
    {
      id: 'm_s4',
      type: 'markdown',
      blocks: [
        { h: '步骤四 · 检索效果测试' },
        { p: '用标准问题测试 TopK 检索，调整混合检索权重，保证该命中的都命中。' },
      ],
    },
    {
      id: 'c4',
      type: 'code',
      stepTitle: '步骤四 · 检索效果测试',
      stepDesc: '测试命中率并调优 TopK。',
      source:
        '# 标准问题集回归测试\n' +
        'hit = retrieval_test(\n' +
        '    questions=eval_set, top_k=3,\n' +
        '    mode="hybrid"\n' +
        ')',
      steps: [
        {
          kind: 'tool',
          name: 'retrieval_test',
          params: { top_k: 3, mode: 'hybrid', test_cases: 20 },
          returns: { hit_rate: '95%', mrr: 0.88 },
          latency: 640,
        },
        {
          kind: 'result',
          payload: {
            kind: 'metrics',
            items: [
              { label: '命中率', value: '95', unit: '%' },
              { label: 'MRR', value: '0.88', unit: '' },
              { label: 'TopK', value: '3', unit: '' },
              { label: '漏检问题', value: '1', unit: '个' },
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
        { h: '步骤五 · 带引用问答' },
        { p: '提问年假问题，回答必须逐条标注来源章节，方便员工核查。' },
      ],
    },
    {
      id: 'c5',
      type: 'code',
      stepTitle: '步骤五 · 带引用问答',
      stepDesc: '运行问答并检查引用是否齐全。',
      source:
        '# 提问：年假规则\n' +
        'qa = rag_agent.ask(\n' +
        '    "入职满一年有几天年假？"\n' +
        ')',
      steps: [
        {
          kind: 'tool',
          name: 'rag_agent.ask',
          params: { question: '年假天数', retrieved: 3 },
          returns: { citations: 2, grounded: true },
          latency: 1080,
        },
        {
          kind: 'result',
          payload: {
            kind: 'text',
            value:
              '入职满一年享有 5 天年假，满三年增加至 7 天。\n依据：《员工手册》第2章 §2.1、§2.3',
          },
        },
      ],
    },

    /* ---------- 步骤六 ---------- */
    {
      id: 'm_s6',
      type: 'markdown',
      blocks: [
        { h: '步骤六 · 拒答边界测试' },
        { p: '提问手册中没有的问题，检验 Agent 是否明确拒答而不是编造。' },
      ],
    },
    {
      id: 'c6',
      type: 'code',
      stepTitle: '步骤六 · 拒答边界测试',
      stepDesc: '无依据问题必须拒答。',
      source:
        '# 手册外问题：健身房\n' +
        'qa = rag_agent.ask(\n' +
        '    "公司附近有健身房吗？"\n' +
        ')',
      steps: [
        {
          kind: 'tool',
          name: 'rag_agent.ask',
          params: { retrieved: 0, fallback: '拒答' },
          returns: { refused: true, hallucinated: false },
          latency: 720,
        },
        {
          kind: 'result',
          payload: {
            kind: 'text',
            value:
              '手册中未找到该信息，无法回答。建议咨询行政部。（已按规则拒答，未编造内容）',
          },
        },
        { kind: 'log', level: 'info', text: '20 个边界用例全部正确拒答，幻觉率 0', delay: 180 },
      ],
    },

    /* ---------- 实验结论 ---------- */
    {
      id: 'm7',
      type: 'markdown',
      blocks: [
        { h: '实验结论' },
        {
          list: [
            '48 个分段全部入库，检索命中率 95%、MRR 0.88',
            '正式回答均带章节引用，依据可核查',
            '手册外问题全部正确拒答，边界测试幻觉率为 0',
          ],
        },
        { callout: '以上输出均为前端模拟结果，正式版由盒子内的 Jupyter 内核返回真实数据。' },
      ],
    },
  ],
}
