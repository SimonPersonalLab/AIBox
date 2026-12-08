/* ============================================================
 * labL2.js — L2 数据炼金 · 脏数据清洗与经营看板（引导式实验）
 * 纯数据文件：单元格定义 + 脚本化输出步骤，无后端、无真实执行。
 * 代码格字段：stepTitle 步骤名 / stepDesc 作用解释 / source 带注释代码
 * 步骤类型：
 *   log      { kind:'log', level:'info'|'stdout'|'warn', text, delay }
 *   progress { kind:'progress', label, ms }
 *   tool     { kind:'tool', name, params, returns, latency }
 *   result   { kind:'result', payload }
 * ============================================================ */

export const LAB_L2 = {
  id: 'L2',
  title: '数据炼金 · 脏数据清洗与经营看板',
  subtitle: '连锁门店销售数据 · 约 2 学时 · 难度 2/5',
  cells: [
    /* ---------- 实验介绍 ---------- */
    {
      id: 'm1',
      type: 'markdown',
      blocks: [
        { h: '实验 Notebook · L2 数据炼金' },
        { p: '腾达科技在武汉有 3 家连锁门店。信息系统导出的 sales_dirty.csv 存在录入错误，管理层要求先清洗数据，再给出经营看板。本 Notebook 完整演示这一过程。' },
        {
          concept:
            'Notebook 由一个个单元格组成：文字格用来讲解，代码格可以运行。代码格左侧的 In [n] 是 Jupyter 的执行序号——括号里的数字表示这是第几次运行，数字越大运行得越晚；还没运行过的单元格括号是空的。',
        },
        {
          expected: [
            '按顺序逐个运行代码格，观察每一步的输出变化',
            '代码里的参数可以自己修改，重新运行即可看到不同结果',
            '演示环境不真实执行，所有输出均为预设的模拟结果',
          ],
        },
      ],
    },

    /* ---------- 步骤一说明 ---------- */
    {
      id: 'm_s1',
      type: 'markdown',
      blocks: [
        { h: '步骤一 · 导入分析工具库' },
        { p: '加载数据分析工具 pandas 和绘图工具 matplotlib，并配置中文显示，为后续清洗与看板做准备。' },
        {
          concept:
            'import 用来导入工具库，约定把 pandas 简写为 pd、matplotlib.pyplot 简写为 plt，后续代码更简洁。',
        },
      ],
    },

    /* ---------- 步骤一：导入 ---------- */
    {
      id: 'c1',
      type: 'code',
      stepTitle: '步骤一 · 导入分析工具库',
      stepDesc: '加载数据分析工具 pandas 和绘图工具 matplotlib，并配置中文显示。',
      source:
        '# 导入 pandas：数据分析的核心工具，约定简写为 pd\n' +
        'import pandas as pd\n' +
        '# 导入 matplotlib：用来绘制图表，约定简写为 plt\n' +
        'import matplotlib.pyplot as plt\n' +
        '\n' +
        '# 配置图表中文字体，避免中文显示成方框\n' +
        'plt.rcParams["font.sans-serif"] = ["SimHei"]',
      steps: [
        { kind: 'log', level: 'info', text: '已加载模块 pandas（数据分析）', delay: 220 },
        { kind: 'log', level: 'info', text: '已加载模块 matplotlib（可视化）', delay: 200 },
        { kind: 'log', level: 'info', text: '图表中文字体已配置', delay: 160 },
      ],
    },

    /* ---------- 步骤二说明 ---------- */
    {
      id: 'm_s2',
      type: 'markdown',
      blocks: [
        { h: '步骤二 · 读取数据并体检' },
        { p: '用 read_csv 把 CSV 文件读成 DataFrame，再通过 shape 了解数据规模，同时扫描数据中存在的质量问题。' },
        {
          concept:
            'DataFrame 是 pandas 里的二维数据表，类似 Excel 的一张表；shape 返回 (行数, 列数)，一眼看清数据规模。',
        },
        {
          expected: [
            '文件读取进度条，模拟真实的读取等待',
            'read_csv 工具调用卡片，记录入参、返回和耗时',
            '数据质量扫描结果和原始数据表（含脏数据）',
          ],
        },
      ],
    },

    /* ---------- 步骤二：读取数据 ---------- */
    {
      id: 'c2',
      type: 'code',
      stepTitle: '步骤二 · 读取销售数据',
      stepDesc: '读取 sales_dirty.csv，查看数据规模，并展示原始数据表。',
      source:
        '# read_csv：读取 CSV 文件，返回一个 DataFrame（二维数据表）\n' +
        'df = pd.read_csv("sales_dirty.csv")\n' +
        '# shape：查看数据的行数和列数\n' +
        'print("数据规模：", df.shape)\n' +
        '# 最后一行直接写变量名，运行后会以表格形式展示它\n' +
        'df',
      steps: [
        { kind: 'progress', label: '正在读取 sales_dirty.csv', ms: 900 },
        {
          kind: 'tool',
          name: 'read_csv',
          params: { filepath: 'sales_dirty.csv', encoding: 'utf-8' },
          returns: { rows: 10, columns: 6, dirty_rows: 4 },
          latency: 420,
        },
        { kind: 'log', level: 'stdout', text: '数据规模： (10, 6)', delay: 200 },
        {
          kind: 'result',
          payload: {
            kind: 'quality',
            items: [
              { issue: '销量缺失值', count: 1, level: 'warn' },
              { issue: '完全重复行', count: 1, level: 'warn' },
              { issue: '负销量', count: 1, level: 'bad' },
              { issue: '单价异常（>100）', count: 1, level: 'bad' },
            ],
          },
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['日期', '门店', '类别', '销量', '单价', '销售额'],
            rows: [
              ['2026-11-24', '光谷店', '茶饮', '128', '12', '1,536'],
              ['2026-11-24', '江汉店', '烘焙', '96', '18', '1,728'],
              ['2026-11-25', '光谷店', '茶饮', 'NaN', '12', 'NaN'],
              ['2026-11-25', '江汉店', '烘焙', '88', '18', '1,584'],
              ['2026-11-26', '光谷店', '茶饮', '132', '12', '1,584'],
              ['2026-11-26', '中商店', '零食', '-24', '15', '-360'],
              ['2026-11-24', '江汉店', '烘焙', '96', '18', '1,728'],
              ['2026-11-27', '中商店', '零食', '110', '1500', '165,000'],
              ['2026-11-28', '光谷店', '茶饮', '120', '12', '1,440'],
              ['2026-11-28', '江汉店', '烘焙', '64', '18', '1,152'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤三说明 ---------- */
    {
      id: 'm_s3',
      type: 'markdown',
      blocks: [
        { h: '步骤三 · 填补缺失值' },
        { p: '光谷店 11-25 的销量缺失。按门店分组，用该门店其余几天销量的平均值填补，保证不影响整体趋势。' },
        {
          concept:
            'groupby("门店") 先按门店分组，transform 对每组执行相同运算；fillna(s.mean()) 用组内均值填补缺失位置。',
        },
        { expected: ['工具卡片记录填补值 130', '整张表剩余缺失值变为 0'] },
      ],
    },

    /* ---------- 步骤三：缺失值 ---------- */
    {
      id: 'c3',
      type: 'code',
      stepTitle: '步骤三 · 填补缺失值',
      stepDesc: '按门店分组，用各门店销量的均值填补缺失的销量。',
      source:
        '# groupby("门店")：按门店分组；transform 对每组执行相同运算\n' +
        '# fillna(s.mean())：用该门店销量的平均值填补缺失值\n' +
        'df["销量"] = df.groupby("门店")["销量"].transform(\n' +
        '    lambda s: s.fillna(s.mean())\n' +
        ')\n' +
        '# isna().sum().sum()：统计整张表还剩多少个缺失值\n' +
        'print("剩余缺失值：", df.isna().sum().sum())',
      steps: [
        {
          kind: 'tool',
          name: 'groupby.transform / fillna',
          params: { group: '门店', strategy: 'mean', fill_value: 130 },
          returns: { filled: 1, remaining_na: 0 },
          latency: 360,
        },
        { kind: 'log', level: 'stdout', text: '剩余缺失值： 0', delay: 180 },
      ],
    },

    /* ---------- 步骤四说明 ---------- */
    {
      id: 'm_s4',
      type: 'markdown',
      blocks: [
        { h: '步骤四 · 删除重复行与处理异常值' },
        { p: '处理剩下三类问题：完全重复的行删除，负销量行剔除，大于 100 元的异常单价改回 15 元。' },
        {
          concept:
            'drop_duplicates 删除重复行；布尔条件 df[df["销量"] > 0] 用来筛选行；df.loc[条件, 列] 只改符合条件的单元格。',
        },
        {
          expected: [
            '重复行删除 1 条、负销量剔除 1 条、异常单价修正 1 条',
            '清洗后数据从 10 行变为 8 行',
          ],
        },
      ],
    },

    /* ---------- 步骤四：重复与异常 ---------- */
    {
      id: 'c4',
      type: 'code',
      stepTitle: '步骤四 · 删除重复行与处理异常值',
      stepDesc: '删除重复行、剔除负销量，并把异常单价改回 15 元。',
      source:
        '# drop_duplicates()：删除完全重复的行，只保留第一行\n' +
        'df = df.drop_duplicates()\n' +
        '# 保留销量大于 0 的行，即剔除负销量\n' +
        'df = df[df["销量"] > 0]\n' +
        '# 把单价大于 100 的异常值统一改回 15 元\n' +
        'df.loc[df["单价"] > 100, "单价"] = 15\n' +
        '# len(df)：查看清洗后还剩多少行\n' +
        'print("清洗后行数：", len(df))',
      steps: [
        {
          kind: 'tool',
          name: 'drop_duplicates',
          params: { subset: '全部列', keep: 'first' },
          returns: { removed: 1 },
          latency: 300,
        },
        {
          kind: 'tool',
          name: '异常值过滤/修正',
          params: { 销量规则: '> 0', 单价上限: 100, 修正值: 15 },
          returns: { 剔除负销量: 1, 修正单价: 1 },
          latency: 480,
        },
        { kind: 'log', level: 'stdout', text: '清洗后行数： 8', delay: 180 },
        {
          kind: 'log',
          level: 'warn',
          text: '2 条异常记录已标记，建议人工核实原始单据',
          delay: 200,
        },
      ],
    },

    /* ---------- 步骤五说明 ---------- */
    {
      id: 'm_s5',
      type: 'markdown',
      blocks: [
        { h: '步骤五 · 核对清洗结果' },
        { p: '清洗完成后用 head 预览前 8 行，确认缺失值已填补、负销量已剔除、异常单价已修正。' },
      ],
    },

    /* ---------- 步骤五：清洗后数据 ---------- */
    {
      id: 'c5',
      type: 'code',
      stepTitle: '步骤五 · 预览清洗后的数据',
      stepDesc: '用 head(8) 查看清洗后的前 8 行，核对处理效果。',
      source:
        '# head(8)：预览前 8 行数据，检查清洗是否生效\n' +
        'df.head(8)',
      steps: [
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['日期', '门店', '类别', '销量', '单价', '销售额'],
            rows: [
              ['2026-11-24', '光谷店', '茶饮', '128', '12', '1,536'],
              ['2026-11-24', '江汉店', '烘焙', '96', '18', '1,728'],
              ['2026-11-25', '光谷店', '茶饮', '130', '12', '1,560'],
              ['2026-11-25', '江汉店', '烘焙', '88', '18', '1,584'],
              ['2026-11-26', '光谷店', '茶饮', '132', '12', '1,584'],
              ['2026-11-27', '中商店', '零食', '110', '15', '1,650'],
              ['2026-11-28', '光谷店', '茶饮', '120', '12', '1,440'],
              ['2026-11-28', '江汉店', '烘焙', '64', '18', '1,152'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤六说明 ---------- */
    {
      id: 'm_s6',
      type: 'markdown',
      blocks: [
        { h: '步骤六 · 门店指标汇总' },
        { p: '按门店分组，用 agg 同时计算总销量和总销售额，得到门店之间的横向对比表。' },
        {
          concept:
            'groupby("门店").agg(...) 先按门店分组，再对每组同时做多个聚合运算，sum 表示求和。',
        },
      ],
    },

    /* ---------- 步骤六：汇总 ---------- */
    {
      id: 'c6',
      type: 'code',
      stepTitle: '步骤六 · 汇总门店经营指标',
      stepDesc: '按门店分组，同时统计总销量和总销售额。',
      source:
        '# groupby("门店").agg(...)：按门店分组并同时计算多个指标\n' +
        'summary = df.groupby("门店").agg(\n' +
        '    总销量=("销量", "sum"),       # sum 表示求和\n' +
        '    总销售额=("销售额", "sum"),\n' +
        ')\n' +
        'summary',
      steps: [
        {
          kind: 'tool',
          name: 'groupby.agg',
          params: { group: '门店', metrics: ['总销量', '总销售额'] },
          returns: { groups: 3 },
          latency: 340,
        },
        {
          kind: 'result',
          payload: {
            kind: 'table',
            columns: ['门店', '总销量', '总销售额'],
            rows: [
              ['中商店', '110', '1,650'],
              ['江汉店', '248', '4,464'],
              ['光谷店', '630', '7,660'],
            ],
          },
        },
      ],
    },

    /* ---------- 步骤七说明 ---------- */
    {
      id: 'm_s7',
      type: 'markdown',
      blocks: [
        { h: '步骤七 · 生成经营看板' },
        { p: '把汇总结果画成柱状图、把每日销售额画成趋势图，并配上关键指标卡，形成一页经营看板。' },
        {
          expected: [
            '4 张关键指标卡：总销售额、总销量、门店数、处理异常数',
            '门店总销售额柱状图，横向对比三家门店',
            '每日销售额趋势折线图，观察经营走势',
          ],
        },
      ],
    },

    /* ---------- 步骤七：经营看板 ---------- */
    {
      id: 'c7',
      type: 'code',
      stepTitle: '步骤七 · 渲染经营看板',
      stepDesc: '创建 1 行 2 列的画布，分别渲染柱状图和趋势折线图。',
      source:
        '# subplots(1, 2)：创建 1 行 2 列的画布，同时放两张图\n' +
        'fig, axes = plt.subplots(1, 2, figsize=(11, 4))\n' +
        '# 左图：各门店总销售额柱状图\n' +
        'summary["总销售额"].plot.bar(ax=axes[0], rot=0)\n' +
        '# 右图：每天总销售额的折线趋势图\n' +
        'df.groupby("日期")["销售额"].sum().plot(ax=axes[1])\n' +
        '# show()：把图表渲染到输出区\n' +
        'plt.show()',
      steps: [
        { kind: 'progress', label: '正在渲染经营看板', ms: 800 },
        {
          kind: 'result',
          payload: {
            kind: 'metrics',
            items: [
              { label: '总销售额', value: '13,774', unit: '元' },
              { label: '总销量', value: '988', unit: '件' },
              { label: '门店数', value: '3', unit: '家' },
              { label: '处理异常', value: '4', unit: '条' },
            ],
          },
        },
        {
          kind: 'result',
          payload: {
            kind: 'bar',
            title: '门店总销售额对比（元）',
            labels: ['中商店', '江汉店', '光谷店'],
            series: [{ name: '总销售额', data: [1650, 4464, 7660] }],
          },
        },
        {
          kind: 'result',
          payload: {
            kind: 'line',
            title: '每日销售额趋势（元）',
            data: [3264, 3144, 1584, 1650, 1440, 1152],
          },
        },
      ],
    },

    /* ---------- 实验结论 ---------- */
    {
      id: 'm3',
      type: 'markdown',
      blocks: [
        { h: '实验结论：3 处待核实异常' },
        {
          list: [
            '中商店 11-27 单价 1500 元，疑似录入错误（正常价 15 元）',
            '中商店出现负销量 -24，疑似退货未走退货流程',
            '江汉店 11-28 销量 64 件，环比下降约 33%，需排查原因',
          ],
        },
        { callout: '以上输出均为前端模拟结果，正式版由盒子内的 Jupyter 内核返回真实数据。' },
      ],
    },
  ],
}
