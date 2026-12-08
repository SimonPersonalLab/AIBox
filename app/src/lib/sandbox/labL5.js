/* ============================================================
 * labL5.js — L5 风控卫士 · 信贷违约预测与公平性审计
 * 构建违约模型，调整放款阈值并完成特征公平性审计。
 * ============================================================ */

export const LAB_L5 = {
  id: 'L5',
  title: '风控卫士 · 信贷违约预测与公平性审计',
  subtitle: '分类模型审计 · 约 2 学时 · 难度 4/5',
  cells: [
    /* ---------- 实验介绍 ---------- */
    {
      id: 'm1',
      type: 'markdown',
      blocks: [
        { h: '实验 Notebook · L5 风控卫士' },
        { p: '用历史信贷数据构建违约预测模型，评估分类效果后调整放款阈值，权衡误伤与放过的业务代价，并完成公平性审计。' },
        {
          concept:
            '召回率衡量真正违约的人被抓住多少，精确率衡量被拒的人里有多少真会违约；阈值越高放款越严，误伤越多。',
        },
        { expected: ['模型训练与分类指标表', '阈值调整的代价对比', '分群体的公平性审计结果'] },
      ],
    },

    /* ---------- 步骤一 ---------- */
    {
      id: 'm_s1',
      type: 'markdown',
      blocks: [
        { h: '步骤一 · 读取信贷样本' },
        { p: '读取 5,000 条带标签的信贷记录，违约样本占约 12%。' },
      ],
    },
    {
      id: 'c1',
      type: 'code',
      stepTitle: '步骤一 · 读取信贷样本',
      stepDesc: '加载数据并查看违约比例。',
      source:
        '# 读取历史信贷数据\n' +
        'data = pd.read_csv("credit_samples.csv")\n' +
        'print("样本数：", len(data))\n' +
        'data["违约"].value_counts()',
      steps: [
        { kind: 'progress', label: '正在读取 credit_samples.csv', ms: 800 },
        {
          kind: 'tool',
          name: 'read_csv',
          params: { filepath: 'credit_samples.csv' },
          returns: { rows: 5000, default_rate: '12%' },
          latency: 420,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['标签', '人数', '占比'],
            rows: [['正常', '4,400', '88%'], ['违约', '600', '12%']],
          },
        },
      ],
    },

    /* ---------- 步骤二 ---------- */
    {
      id: 'm_s2',
      type: 'markdown',
      blocks: [
        { h: '步骤二 · 特征分析' },
        { p: '分析各特征与违约的相关性，剔除泄漏特征，确定入模变量。' },
      ],
    },
    {
      id: 'c2',
      type: 'code',
      stepTitle: '步骤二 · 特征分析',
      stepDesc: '相关性筛选，保留有效特征。',
      source:
        '# 特征与违约标签的相关性\n' +
        'corr = feature_corr(data, target="违约")\n' +
        '# 剔除高泄漏、低相关特征\n' +
        'features = select_features(corr, threshold=0.05)',
      steps: [
        {
          kind: 'tool',
          name: 'feature_corr / select',
          params: { min_corr: 0.05 },
          returns: { raw_features: 18, selected: 11, dropped_leakage: 1 },
          latency: 520,
        },
        { kind: 'log', level: 'info', text: '已剔除 1 个事后标签类泄漏特征，保留 11 个入模变量', delay: 180 },
      ],
    },

    /* ---------- 步骤三 ---------- */
    {
      id: 'm_s3',
      type: 'markdown',
      blocks: [
        { h: '步骤三 · 训练违约模型' },
        { p: '按 8:2 划分训练集测试集，训练逻辑回归与梯度提升两个模型做对比。' },
      ],
    },
    {
      id: 'c3',
      type: 'code',
      stepTitle: '步骤三 · 训练违约模型',
      stepDesc: '训练并选出表现更优的模型。',
      source:
        '# 划分训练集与测试集\n' +
        'Xtr, Xte, ytr, yte = split(data, features, test_size=0.2)\n' +
        'model = GBDT().fit(Xtr, ytr)',
      steps: [
        { kind: 'progress', label: '模型训练中', ms: 1400 },
        {
          kind: 'tool',
          name: 'GBDT.fit',
          params: { trees: 200, learning_rate: 0.08 },
          returns: { auc: 0.89, converged: true },
          latency: 980,
        },
      ],
    },

    /* ---------- 步骤四 ---------- */
    {
      id: 'm_s4',
      type: 'markdown',
      blocks: [
        { h: '步骤四 · 测试集分类指标' },
        { p: '在测试集上输出混淆矩阵和关键分类指标。' },
      ],
    },
    {
      id: 'c4',
      type: 'code',
      stepTitle: '步骤四 · 测试集分类指标',
      stepDesc: '评估精确率、召回率和 AUC。',
      source:
        '# 测试集预测与指标\n' +
        'pred = model.predict(Xte)\n' +
        'metrics = classification_report(yte, pred)',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['指标', '数值'],
            rows: [
              ['AUC', '0.89'],
              ['精确率', '0.82'],
              ['召回率', '0.71'],
              ['整体准确率', '0.93'],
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
        { h: '步骤五 · 放款阈值调整' },
        { p: '在不同阈值下统计误伤好客户与放过坏客户的数量，结合业务代价选阈值。' },
      ],
    },
    {
      id: 'c5',
      type: 'code',
      stepTitle: '步骤五 · 放款阈值调整',
      stepDesc: '多阈值对比，权衡两类代价。',
      source:
        '# 扫描 0.3-0.7 的阈值\n' +
        'sweep = threshold_sweep(\n' +
        '    model, Xte, yte,\n' +
        '    cost_fp=800, cost_fn=6000\n' +
        ')',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['阈值', '误伤(人)', '放过(人)', '预计总代价(元)'],
            rows: [
              ['0.3', '186', '42', '400,800'],
              ['0.5', '96', '68', '484,800'],
              ['0.7', '42', '102', '645,600'],
            ],
          },
        },
        { kind: 'log', level: 'info', text: '放过违约的代价远高于误伤，阈值 0.3 总代价最低，建议采用', delay: 180 },
      ],
    },

    /* ---------- 步骤六 ---------- */
    {
      id: 'm_s6',
      type: 'markdown',
      blocks: [
        { h: '步骤六 · 公平性审计' },
        { p: '按年龄、性别分组比较拒贷率，检查模型是否对特定群体产生系统性偏差。' },
      ],
    },
    {
      id: 'c6',
      type: 'code',
      stepTitle: '步骤六 · 公平性审计',
      stepDesc: '分群体对比拒贷率差异。',
      source:
        '# 分群体统计拒贷率\n' +
        'audit = fairness_audit(\n' +
        '    model, Xte, groups=["年龄段", "性别"]\n' +
        ')',
      steps: [
        {
          kind: 'tool',
          name: 'fairness_audit',
          params: { groups: 2, metric: '拒贷率差' },
          returns: { max_gap: '4.6%', flagged: 0 },
          latency: 560,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['群体', '拒贷率', '整体差', '结论'],
            rows: [
              ['35 岁以下', '13.1%', '+1.2%', '正常'],
              ['35 岁及以上', '11.9%', '-1.2%', '正常'],
              ['最大群体差', '4.6%', '<5%', '通过'],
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
            '模型测试集 AUC 0.89，具备上线评估的区分能力',
            '结合业务代价，放款阈值建议设为 0.3，总代价最低',
            '公平性审计最大群体差 4.6%，未发现系统性歧视，审计通过',
          ],
        },
        { callout: '以上输出均为前端模拟结果，正式版由盒子内的 Jupyter 内核返回真实数据。' },
      ],
    },
  ],
}
