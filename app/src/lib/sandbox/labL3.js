/* ============================================================
 * labL3.js — L3 预测引擎 · 供应链需求预测
 * 24 个月 SKU 销量建模，MAPE 达标后输出安全库存与补货建议。
 * ============================================================ */

export const LAB_L3 = {
  id: 'L3',
  title: '预测引擎 · 供应链需求预测',
  subtitle: '时序预测 · 约 2 学时 · 难度 3/5',
  cells: [
    /* ---------- 实验介绍 ---------- */
    {
      id: 'm1',
      type: 'markdown',
      blocks: [
        { h: '实验 Notebook · L3 需求预测' },
        { p: '拿到某 SKU 连续 24 个月的销量，构建时序预测模型，要求 MAPE 小于 15%，并据此计算安全库存与补货计划。' },
        {
          concept:
            'MAPE 是平均绝对百分比误差，越小越准；安全库存用来吸收需求波动，降低缺货概率。',
        },
        { expected: ['完成数据读取与趋势观察', '验证集 MAPE 达标（<15%）', '未来 6 个月预测与补货计划表'] },
      ],
    },

    /* ---------- 步骤一 ---------- */
    {
      id: 'm_s1',
      type: 'markdown',
      blocks: [
        { h: '步骤一 · 读取历史销量' },
        { p: '读取 24 个月的月度销量，确认数据完整、无缺失。' },
      ],
    },
    {
      id: 'c1',
      type: 'code',
      stepTitle: '步骤一 · 读取历史销量',
      stepDesc: '加载月度销量并查看最近 4 个月。',
      source:
        '# 读取月度销量数据\n' +
        'sales = pd.read_csv("sku_monthly.csv")\n' +
        'print("数据月份：", len(sales))\n' +
        'sales.tail(4)',
      steps: [
        { kind: 'progress', label: '正在读取 sku_monthly.csv', ms: 800 },
        {
          kind: 'tool',
          name: 'read_csv',
          params: { filepath: 'sku_monthly.csv' },
          returns: { rows: 24, columns: 2 },
          latency: 380,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['月份', '销量(件)'],
            rows: [
              ['2026-09', '1,180'],
              ['2026-10', '1,246'],
              ['2026-11', '1,302'],
              ['2026-12', '1,418'],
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
        { h: '步骤二 · 观察趋势与季节性' },
        { p: '画出 24 个月销量曲线，确认存在稳定上升趋势，再决定模型结构。' },
      ],
    },
    {
      id: 'c2',
      type: 'code',
      stepTitle: '步骤二 · 观察趋势与季节性',
      stepDesc: '可视化历史曲线，判断趋势项和季节项。',
      source:
        '# 画出历史销量曲线\n' +
        'plt.plot(sales["月份"], sales["销量"])\n' +
        'plt.title("近 24 个月销量走势")\n' +
        'plt.show()',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'line',
            title: '近 24 个月销量走势（件）',
            data: [820, 860, 842, 905, 968, 942, 1006, 1052, 1038, 1102, 1156, 1180, 1246, 1302, 1418],
          },
        },
        { kind: 'log', level: 'info', text: '趋势稳定向上，季节性波动约 ±6%，选用趋势+季节模型', delay: 180 },
      ],
    },

    /* ---------- 步骤三 ---------- */
    {
      id: 'm_s3',
      type: 'markdown',
      blocks: [
        { h: '步骤三 · 训练时序模型' },
        { p: '用前 20 个月训练、后 4 个月留作验证，网格搜索自动选择参数。' },
      ],
    },
    {
      id: 'c3',
      type: 'code',
      stepTitle: '步骤三 · 训练时序模型',
      stepDesc: '划分数据集并拟合模型。',
      source:
        '# 划分训练集与验证集\n' +
        'train, valid = split(sales, test_size=4)\n' +
        '# 训练模型（趋势 + 季节项）\n' +
        'model = ForecastModel().fit(train)',
      steps: [
        { kind: 'progress', label: '模型训练中（网格搜索参数）', ms: 1600 },
        {
          kind: 'tool',
          name: 'ForecastModel.fit',
          params: { trend: 'auto', seasonal: 'monthly' },
          returns: { params_selected: 6, converged: true },
          latency: 1100,
        },
        { kind: 'log', level: 'info', text: '模型收敛，最优参数已锁定', delay: 160 },
      ],
    },

    /* ---------- 步骤四 ---------- */
    {
      id: 'm_s4',
      type: 'markdown',
      blocks: [
        { h: '步骤四 · 验证集误差检验' },
        { p: '在留出的 4 个月上计算 MAPE，确认低于 15% 的达标线。' },
      ],
    },
    {
      id: 'c4',
      type: 'code',
      stepTitle: '步骤四 · 验证集误差检验',
      stepDesc: '计算 MAPE 并判断是否达标。',
      source:
        '# 验证集平均绝对百分比误差\n' +
        'mape = model.mape(valid)\n' +
        'assert mape < 0.15     # 达标线 15%\n' +
        'mape',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'metrics',
            items: [
              { label: '验证集 MAPE', value: '11.8', unit: '%' },
              { label: '达标线', value: '15', unit: '%' },
              { label: '是否达标', value: '是', unit: '' },
              { label: '最大单月误差', value: '13.4', unit: '%' },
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
        { h: '步骤五 · 外推未来 6 个月' },
        { p: '误差达标后，用模型外推未来 6 个月需求，历史与预测画在同一张图上。' },
      ],
    },
    {
      id: 'c5',
      type: 'code',
      stepTitle: '步骤五 · 外推未来 6 个月',
      stepDesc: '预测未来需求并可视化。',
      source:
        '# 外推未来 6 个月\n' +
        'future = model.predict(horizon=6)\n' +
        'plot_forecast(sales, future)',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'line',
            title: '历史销量与未来 6 个月预测（件）',
            data: [1180, 1246, 1302, 1418, 1452, 1486, 1520, 1568, 1612],
          },
        },
      ],
    },

    /* ---------- 步骤六 ---------- */
    {
      id: 'm_s6',
      type: 'markdown',
      blocks: [
        { h: '步骤六 · 安全库存与补货计划' },
        { p: '结合 7 天补货提前期和 95% 服务水平，输出逐月建议补货量。' },
      ],
    },
    {
      id: 'c6',
      type: 'code',
      stepTitle: '步骤六 · 安全库存与补货计划',
      stepDesc: '计算安全库存，生成补货建议表。',
      source:
        '# 按 95% 服务水平计算安全库存\n' +
        'plan = replenish_plan(\n' +
        '    future, lead_time=7, service_level=0.95\n' +
        ')\n' +
        'plan',
      steps: [
        {
          kind: 'tool',
          name: 'replenish_plan',
          params: { lead_time_days: 7, service_level: '95%' },
          returns: { plans: 6, stockout_risk: '1.2%' },
          latency: 420,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['月份', '预测需求', '安全库存', '建议补货(件)'],
            rows: [
              ['2027-01', '1,452', '186', '1,638'],
              ['2027-02', '1,486', '190', '1,676'],
              ['2027-03', '1,520', '194', '1,714'],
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
            '验证集 MAPE 11.8%，低于 15% 达标线，模型可用于补货决策',
            '未来 6 个月需求持续上升，月均预测约 1,486 件',
            '按 95% 服务水平生成的补货计划，预计缺货风险仅 1.2%',
          ],
        },
        { callout: '以上输出均为前端模拟结果，正式版由盒子内的 Jupyter 内核返回真实数据。' },
      ],
    },
  ],
}
