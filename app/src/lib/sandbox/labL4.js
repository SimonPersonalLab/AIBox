/* ============================================================
 * labL4.js — L4 精准触达 · 客户分层与营销 ROI
 * RFM 建模 + K-Means 聚类，输出分层文案与 ROI 测算。
 * ============================================================ */

export const LAB_L4 = {
  id: 'L4',
  title: '精准触达 · 客户分层与营销 ROI',
  subtitle: 'RFM 聚类 · 约 2 学时 · 难度 3/5',
  cells: [
    /* ---------- 实验介绍 ---------- */
    {
      id: 'm1',
      type: 'markdown',
      blocks: [
        { h: '实验 Notebook · L4 客户分层' },
        { p: '基于会员消费记录构建 RFM 指标，用 K-Means 把客户分成 4 类，匹配差异化触达文案，并用 ROI 模拟器测算预期收益。' },
        {
          concept:
            'RFM 分别是最近一次消费 Recency、消费频率 Frequency、消费金额 Monetary；K-Means 按特征距离把客户自动分组。',
        },
        { expected: ['RFM 指标表与标准化处理', '4 类客群画像与占比', '分层文案与 ROI 测算结果'] },
      ],
    },

    /* ---------- 步骤一 ---------- */
    {
      id: 'm_s1',
      type: 'markdown',
      blocks: [
        { h: '步骤一 · 读取会员消费记录' },
        { p: '读取订单明细，确认覆盖近 12 个月、共 2,000 名会员。' },
      ],
    },
    {
      id: 'c1',
      type: 'code',
      stepTitle: '步骤一 · 读取会员消费记录',
      stepDesc: '加载订单数据并核对规模。',
      source:
        '# 读取会员订单明细\n' +
        'orders = pd.read_csv("member_orders.csv")\n' +
        'print("订单数：", len(orders))\n' +
        'orders.head(3)',
      steps: [
        { kind: 'progress', label: '正在读取 member_orders.csv', ms: 800 },
        {
          kind: 'tool',
          name: 'read_csv',
          params: { filepath: 'member_orders.csv' },
          returns: { orders: 8640, members: 2000 },
          latency: 420,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['会员ID', '下单日期', '金额(元)'],
            rows: [
              ['M10023', '2026-11-28', '286'],
              ['M10023', '2026-12-01', '158'],
              ['M10487', '2026-12-02', '420'],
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
        { h: '步骤二 · 计算 RFM 指标' },
        { p: '按会员聚合：距今天数、订单数、总金额，并做标准化消除量纲差异。' },
      ],
    },
    {
      id: 'c2',
      type: 'code',
      stepTitle: '步骤二 · 计算 RFM 指标',
      stepDesc: '聚合得到 RFM 并标准化。',
      source:
        '# 按会员聚合三个指标\n' +
        'rfm = build_rfm(orders, today="2026-12-05")\n' +
        '# 标准化，让三个指标权重可比\n' +
        'X = standard_scale(rfm)',
      steps: [
        {
          kind: 'tool',
          name: 'build_rfm / scale',
          params: { recency_ref: '2026-12-05', scaler: 'zscore' },
          returns: { features: 3, samples: 2000 },
          latency: 560,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['会员ID', 'R(天)', 'F(次)', 'M(元)'],
            rows: [
              ['M10023', '4', '12', '3,860'],
              ['M10487', '3', '8', '2,140'],
              ['M12091', '62', '2', '320'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤三 ---------- */
    {
      id: 'm_s3',
      type: 'markdown',
      blocks: [
        { h: '步骤三 · K-Means 聚类分群' },
        { p: '用肘部法确定 4 类，运行 K-Means 给每名会员打上客群标签。' },
      ],
    },
    {
      id: 'c3',
      type: 'code',
      stepTitle: '步骤三 · K-Means 聚类分群',
      stepDesc: '聚类并统计每类人数。',
      source:
        '# K-Means 聚成 4 类\n' +
        'model = KMeans(n_clusters=4, random_state=42)\n' +
        'rfm["客群"] = model.fit_predict(X)',
      steps: [
        { kind: 'progress', label: 'K-Means 迭代聚类中', ms: 1200 },
        {
          kind: 'tool',
          name: 'KMeans.fit_predict',
          params: { k: 4, random_state: 42 },
          returns: { iterations: 12, converged: true },
          latency: 780,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['客群编号', '人数', '占比'],
            rows: [
              ['0', '320', '16%'],
              ['1', '560', '28%'],
              ['2', '780', '39%'],
              ['3', '340', '17%'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤四 ---------- */
    {
      id: 'm_s4',
      type: 'markdown',
      blocks: [
        { h: '步骤四 · 客群画像与命名' },
        { p: '对照各类 RFM 均值给出业务命名，形成可直接用于运营的客群画像。' },
      ],
    },
    {
      id: 'c4',
      type: 'code',
      stepTitle: '步骤四 · 客群画像与命名',
      stepDesc: '输出画像表和占比柱状图。',
      source:
        '# 各客群 RFM 均值画像\n' +
        'profile = rfm.groupby("客群").mean()\n' +
        'profile',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['客群', 'R(天)', 'F(次)', 'M(元)', '业务命名'],
            rows: [
              ['0', '5', '13', '4,200', '高价值核心'],
              ['1', '12', '8', '2,100', '重点发展'],
              ['2', '35', '4', '860', '一般维持'],
              ['3', '70', '2', '280', '流失预警'],
            ],
          },
        },
        {
          kind: 'result',
          payload: {
            kind: 'bar',
            title: '四类客群人数分布',
            labels: ['高价值', '重点发展', '一般维持', '流失预警'],
            series: [{ name: '人数', data: [320, 560, 780, 340] }],
          },
        },
      ],
    },

    /* ---------- 步骤五 ---------- */
    {
      id: 'm_s5',
      type: 'markdown',
      blocks: [
        { h: '步骤五 · 生成分层触达文案' },
        { p: 'AI 按客群特征生成差异化文案：高价值客户重权益，流失预警客户重召回。' },
      ],
    },
    {
      id: 'c5',
      type: 'code',
      stepTitle: '步骤五 · 生成分层触达文案',
      stepDesc: '按客群自动生成对应营销文案。',
      source:
        '# 按客群调用文案生成\n' +
        'copy = ai.copywriter(\n' +
        '    segments=["高价值核心", "流失预警"]\n' +
        ')',
      steps: [
        {
          kind: 'tool',
          name: 'ai.copywriter',
          params: { tone: '分客群适配', channels: '短信+企微' },
          returns: { copies: 4, approved: 4 },
          latency: 920,
        },
        {
          kind: 'result',
          payload: {
            kind: 'text',
            value:
              '【高价值核心】专属新品优先购 + 会员日双倍积分\n【流失预警】好久不见，回归礼包已到账，限时 3 天',
          },
        },
      ],
    },

    /* ---------- 步骤六 ---------- */
    {
      id: 'm_s6',
      type: 'markdown',
      blocks: [
        { h: '步骤六 · ROI 模拟测算' },
        { p: '按历史转化率模拟各客群投放回报，选择 ROI 最高的预算分配方案。' },
      ],
    },
    {
      id: 'c6',
      type: 'code',
      stepTitle: '步骤六 · ROI 模拟测算',
      stepDesc: '测算各客群投入产出并择优。',
      source:
        '# ROI 模拟器：投入、转化、回报\n' +
        'roi = roi_simulator(\n' +
        '    budget=50000, segments=profile\n' +
        ')\n' +
        'roi',
      steps: [
        {
          kind: 'tool',
          name: 'roi_simulator',
          params: { budget: 50000, basis: '历史转化率' },
          returns: { scenarios: 3, best: '方案B' },
          latency: 640,
        },
        {
          kind: 'result',
          payload: {
            kind: 'metrics',
            items: [
              { label: '预计投入', value: '5.0', unit: '万元' },
              { label: '预计回报', value: '18.6', unit: '万元' },
              { label: '整体 ROI', value: '3.72', unit: '' },
              { label: '触达人数', value: '2,000', unit: '人' },
            ],
          },
        },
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
            '2,000 名会员被分为 4 类，高价值核心客户占 16% 但贡献最高',
            '分层文案与客群特征一一匹配，避免无差别群发',
            '最优方案预计整体 ROI 3.72，预算向高价值与召回客群倾斜',
          ],
        },
        { callout: '以上输出均为前端模拟结果，正式版由盒子内的 Jupyter 内核返回真实数据。' },
      ],
    },
  ],
}
