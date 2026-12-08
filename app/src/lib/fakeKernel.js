/* ============================================================
 * fakeKernel.js — Jupyter 沙箱前端模拟内核
 * 不接入后端、不真实执行代码；按代码特征回放内置演示脚本。
 * 内置两个演示数据集：股票日线（量化课程）、门店销售（L2 实验）
 * 事件契约（onEvent）：
 *   { type: 'info',   text }
 *   { type: 'stdout', text }
 *   { type: 'stderr', text }
 *   { type: 'result', payload }
 *   { type: 'error',  name, message, traceback }
 *   { type: 'done',   no, ms, memMB }
 * ============================================================ */

export const KERNEL_VERSION = 'Python 3.11.9'
export const MEM_LIMIT_MB = 2048

const BUILTIN_NAMES = new Set([
  'print', 'len', 'range', 'str', 'int', 'float', 'list', 'dict', 'set',
  'tuple', 'sum', 'min', 'max', 'abs', 'round', 'enumerate', 'zip', 'map',
  'open', 'type', 'sorted', 'True', 'False', 'None',
])
const KEYWORDS = new Set([
  'if', 'elif', 'else', 'for', 'while', 'in', 'def', 'return', 'import',
  'from', 'as', 'with', 'try', 'except', 'finally', 'not', 'and', 'or',
  'pass', 'break', 'continue', 'lambda', 'class', 'self',
])
const MODULE_ALIASES = new Set(['pd', 'np', 'plt'])

/* 数据集一：量化课程示例股票日线 */
const STOCK_DATA = [
  { date: '2026-11-24', open: 12.36, high: 12.72, low: 12.28, close: 12.61, volume: 168200 },
  { date: '2026-11-25', open: 12.60, high: 12.88, low: 12.55, close: 12.74, volume: 195400 },
  { date: '2026-11-26', open: 12.75, high: 12.91, low: 12.49, close: 12.52, volume: 210300 },
  { date: '2026-11-27', open: 12.50, high: 12.66, low: 12.31, close: 12.38, volume: 176800 },
  { date: '2026-11-28', open: 12.40, high: 12.97, low: 12.36, close: 12.89, volume: 243100 },
  { date: '2026-12-01', open: 12.90, high: 13.14, low: 12.82, close: 13.05, volume: 228700 },
  { date: '2026-12-02', open: 13.04, high: 13.22, low: 12.95, close: 13.12, volume: 198600 },
  { date: '2026-12-03', open: 13.10, high: 13.38, low: 13.02, close: 13.29, volume: 236400 },
]

/* 数据集二：L2 连锁门店销售（含脏数据，null 表示缺失） */
const SALES_DATA = [
  { 日期: '2026-11-24', 门店: '光谷店', 类别: '茶饮', 销量: 128, 单价: 12, 销售额: 1536 },
  { 日期: '2026-11-24', 门店: '江汉店', 类别: '烘焙', 销量: 96, 单价: 18, 销售额: 1728 },
  { 日期: '2026-11-25', 门店: '光谷店', 类别: '茶饮', 销量: null, 单价: 12, 销售额: null },
  { 日期: '2026-11-25', 门店: '江汉店', 类别: '烘焙', 销量: 88, 单价: 18, 销售额: 1584 },
  { 日期: '2026-11-26', 门店: '光谷店', 类别: '茶饮', 销量: 132, 单价: 12, 销售额: 1584 },
  { 日期: '2026-11-26', 门店: '中商店', 类别: '零食', 销量: -24, 单价: 15, 销售额: -360 },
  { 日期: '2026-11-24', 门店: '江汉店', 类别: '烘焙', 销量: 96, 单价: 18, 销售额: 1728 },
  { 日期: '2026-11-27', 门店: '中商店', 类别: '零食', 销量: 110, 单价: 1500, 销售额: 165000 },
  { 日期: '2026-11-28', 门店: '光谷店', 类别: '茶饮', 销量: 120, 单价: 12, 销售额: 1440 },
  { 日期: '2026-11-28', 门店: '江汉店', 类别: '烘焙', 销量: 64, 单价: 18, 销售额: 1152 },
]

/* ---------------- 通用输出构造 ---------------- */

function fmtCell(v) {
  if (v === null || v === undefined) return 'NaN'
  return typeof v === 'number' ? v.toLocaleString('en-US') : String(v)
}

function objectTable(records, columns) {
  const cols = columns ?? Object.keys(records[0] ?? {})
  return {
    kind: 'table',
    columns: cols,
    rows: records.map(r => cols.map(c => fmtCell(r[c]))),
  }
}

function quantile(arr, p) {
  const s = [...arr].sort((a, b) => a - b)
  const idx = (s.length - 1) * p
  const lo = Math.floor(idx), hi = Math.ceil(idx)
  return s[lo] + (s[hi] - s[lo]) * (idx - lo)
}

/* 通用描述统计：count/mean/std/分位数/极值 */
function describeTable(records, numericCols) {
  const stats = ['count', 'mean', 'std', 'min', '25%', '50%', '75%', 'max']
  const rows = stats.map(st => {
    const row = { stat: st }
    numericCols.forEach(c => {
      const vals = records.map(r => r[c]).filter(v => v !== null && v !== undefined)
      let v
      if (st === 'count') v = vals.length
      else if (st === 'mean') v = vals.reduce((a, b) => a + b, 0) / vals.length
      else if (st === 'std') {
        const m = vals.reduce((a, b) => a + b, 0) / vals.length
        v = Math.sqrt(vals.reduce((a, b) => a + (b - m) ** 2, 0) / (vals.length - 1))
      } else if (st === 'min') v = Math.min(...vals)
      else if (st === 'max') v = Math.max(...vals)
      else v = quantile(vals, { '25%': 0.25, '50%': 0.5, '75%': 0.75 }[st])
      row[c] = Number.isInteger(v) ? String(v) : v.toFixed(2)
    })
    return row
  })
  return objectTable(rows, ['stat', ...numericCols])
}

function stockChartPayload() {
  const n = 24
  const data = Array.from({ length: n }, (_, i) =>
    +(12.6 + Math.sin(i / 2.8) * 0.85 + i * 0.05).toFixed(2))
  return { kind: 'chart', title: '收盘价走势 · 模拟输出', data }
}

/* ---------------- 解析辅助 ---------------- */

/* 去掉注释与字符串字面量（保留换行），避免字符串内单词被误判为标识符 */
function stripStringsAndComments(src) {
  return src
    .replace(/#.*$/gm, '')
    .replace(
      /(?:[fFrRbB]{0,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/g,
      m => m.replace(/[^\n]/g, ' '),
    )
}

function countChar(s, ch) {
  return (s.match(new RegExp(`\\${ch}`, 'g')) ?? []).length
}

function pyError(name, message, lineNo = 1, hint = '') {
  return {
    name, message,
    traceback: [
      'Traceback (most recent call last):',
      `  File "<stdin>", line ${lineNo}, in <module>`,
      `${name}: ${message}`,
      hint,
    ].filter(Boolean).join('\n'),
  }
}

function parseAssignment(line) {
  const m = line.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/)
  return m ? { name: m[1], rhs: m[2] } : null
}

function inferValue(rhs, vars) {
  const t = rhs.trim()
  if (/read_csv/.test(t)) return { type: 'DataFrame', value: '模拟数据集' }
  if (/^-?\d+$/.test(t)) return { type: 'int', value: t }
  if (/^-?\d*\.\d+$/.test(t)) return { type: 'float', value: t }
  if (/^["'].*["']$/.test(t)) return { type: 'str', value: t }
  if (t.startsWith('[')) return { type: 'list', value: t.length > 26 ? `${t.slice(0, 26)}…` : t }
  if (t.startsWith('{')) return { type: 'dict', value: '{…}' }
  const ref = t.match(/^([A-Za-z_]\w*)/)
  if (ref && vars.has(ref[1])) return { type: 'obj', value: t }
  return { type: 'obj', value: t }
}

function evalPrintArgs(argStr, vars, locals = {}) {
  if (!argStr.trim()) return ''
  return argStr.split(',').map(part => {
    const a = part.trim()
    const fstr = a.match(/^f["'](.*)["']$/)
    if (fstr) return fstr[1].replace(/\{(\w+)\}/g, (_, n) => locals[n] ?? vars.get(n)?.value ?? `{${n}}`)
    const s = a.match(/^["'](.*)["']$/)
    if (s) return s[1]
    if (/^-?[\d.]+$/.test(a)) return a
    if (a in locals) return String(locals[a])
    const v = vars.get(a)
    if (v) return String(v.value).replace(/^["']|["']$/g, '')
    return a
  }).join(' ')
}

/* ---------------- 场景回放 ---------------- */

async function playScenario(code, onEvent, ctx) {
  const { vars, emit, delay, dataset } = ctx
  const lines = code.split('\n').map(l => l.trim())
  const flat = code.replace(/\s+/g, ' ').trim()

  const isSales = dataset.current === 'sales'
  const records = isSales ? SALES_DATA : STOCK_DATA

  /* 1. Python2 风格 print */
  if (/^print\s+["']/m.test(code)) {
    throw pyError('SyntaxError', "Missing parentheses in call to 'print'. Did you mean print(...)?")
  }

  /* 2. 括号不配对（忽略注释与字符串） */
  const codeNoComment = stripStringsAndComments(code)
  if (countChar(codeNoComment, '(') !== countChar(codeNoComment, ')') ||
      countChar(codeNoComment, '[') !== countChar(codeNoComment, ']')) {
    throw pyError('SyntaxError', 'incomplete input（括号未闭合）')
  }

  /* 2.5 依赖前置校验：未定义的变量直接报错，避免后续场景凭空出结果 */
  const aliases = new Set([...BUILTIN_NAMES, ...MODULE_ALIASES])
  lines.forEach(l => {
    /* import a / import a as b：模块名与别名都登记 */
    const imp = l.match(/^import\s+(\w+)(?:\s+as\s+(\w+))?/)
    if (imp) {
      aliases.add(imp[1])
      if (imp[2]) aliases.add(imp[2])
    }
    /* from a import b, c / from a import b as d：导入的名字登记 */
    const from = l.match(/^from\s+[\w.]+\s+import\s+(.+)$/)
    if (from) {
      from[1].split(',').forEach(part => {
        const m = part.trim().match(/^(\w+)(?:\s+as\s+(\w+))?/)
        if (m) {
          aliases.add(m[1])
          if (m[2]) aliases.add(m[2])
        }
      })
    }
  })
  /* for 循环变量在本块内有效 */
  const loopVars = new Set()
  codeNoComment.split('\n').forEach(l => {
    const fm = l.match(/for\s+(\w+)\s+in/)
    if (fm) loopVars.add(fm[1])
  })
  /* 本块内的赋值先登记，后续行与后续块可直接引用 */
  const localAssigns = new Set()
  lines.forEach(l => {
    const a = parseAssignment(l)
    if (a) {
      if (!vars.has(a.name)) vars.set(a.name, inferValue(a.rhs, vars))
      localAssigns.add(a.name)
    }
  })
  /* 点号后的标识符是属性/方法名（如 df.describe），不属于变量名查找 */
  const codeNoAttr = codeNoComment.replace(/\.\s*[A-Za-z_]\w*/g, ' ')
  const identifiers = [...new Set(codeNoAttr.match(/[A-Za-z_]\w*/g) ?? [])]
  const undef = identifiers.find(n =>
    !aliases.has(n) && !KEYWORDS.has(n) && !vars.has(n) &&
    !localAssigns.has(n) && !loopVars.has(n))
  if (undef) {
    const looksLikeData = /df|data|frame|table/i.test(undef)
    throw pyError(
      'NameError',
      `name '${undef}' is not defined`,
      1,
      looksLikeData
        ? '提示：请先运行上方包含 read_csv 的代码块读取数据，再运行本块。'
        : '提示：请先运行上方定义该变量的代码块，再运行本块。',
    )
  }

  /* 3. 纯导入单元格 */
  if (lines.every(l => !l || l.startsWith('import ') || l.startsWith('from '))) {
    for (const l of lines.filter(Boolean)) {
      const mod = l.match(/(?:import|from)\s+([\w.]+)/)?.[1] ?? l
      emit(onEvent, { type: 'info', text: `已加载模块 ${mod}` })
      await delay(180)
    }
    return
  }

  /* 4. 读取 CSV：按文件名切换当前数据集 */
  if (/read_csv/.test(flat)) {
    const file = flat.match(/read_csv\(\s*["']([^"']+)["']/)?.[1] ?? 'stock_daily.csv'
    const sales = /sales/.test(file)
    dataset.current = sales ? 'sales' : 'stock'
    emit(onEvent, { type: 'stdout', text: `正在读取 ${file} …` })
    await delay()
    const data = sales ? SALES_DATA : STOCK_DATA
    emit(onEvent, {
      type: 'stdout',
      text: `解析成功：${data.length} 行 × ${Object.keys(data[0]).length} 列`,
    })
    await delay(180)
    const assign = lines.map(parseAssignment).find(a => a && /read_csv/.test(a.rhs))
    if (assign) {
      vars.set(assign.name, {
        type: 'DataFrame',
        value: `${data.length} 行 × ${Object.keys(data[0]).length} 列`,
      })
    }
    emit(onEvent, { type: 'result', payload: objectTable(data) })
    return
  }

  /* 5. value_counts 频次统计 */
  const vcM = flat.match(/\[["']([^"']+)["']\]\s*\.value_counts/)
  if (vcM) {
    const col = vcM[1]
    const counts = new Map()
    records.forEach(r => {
      const k = fmtCell(r[col])
      counts.set(k, (counts.get(k) ?? 0) + 1)
    })
    emit(onEvent, {
      type: 'result',
      payload: {
        kind: 'table',
        columns: [col, 'count'],
        rows: [...counts.entries()].map(([k, v]) => [k, String(v)]),
      },
    })
    return
  }

  /* 6. groupby 分组聚合（支持 sum / mean / count） */
  const gbM = flat.match(/groupby\(\s*["']([^"']+)["']\s*\)(?:\[\s*["']([^"']+)["']\s*\])?\s*\.(\w+)/)
  if (gbM) {
    const [, groupCol, metricCol, agg] = gbM
    const groups = new Map()
    records.forEach(r => {
      const key = fmtCell(r[groupCol])
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(r)
    })
    const rows = [...groups.entries()].map(([key, rs]) => {
      let v
      if (!metricCol || agg === 'count') v = rs.length
      else {
        const vals = rs.map(r => r[metricCol]).filter(x => x !== null && x !== undefined)
        if (agg === 'mean') v = +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)
        else v = vals.reduce((a, b) => a + b, 0)
      }
      return [key, String(v)]
    })
    emit(onEvent, {
      type: 'result',
      payload: {
        kind: 'table',
        columns: [groupCol, metricCol ? `${metricCol}_${agg}` : 'count'],
        rows,
      },
    })
    return
  }

  /* 7. describe 描述统计（按当前数据集选择数值列） */
  if (/\.describe\(/.test(flat)) {
    emit(onEvent, {
      type: 'result',
      payload: isSales
        ? describeTable(SALES_DATA, ['销量', '单价', '销售额'])
        : describeTable(STOCK_DATA, ['open', 'high', 'low', 'close', 'volume']),
    })
    return
  }

  /* 8. head 预览 */
  if (/\.head\(/.test(flat)) {
    const n = Number(flat.match(/\.head\((\d+)\)/)?.[1] ?? 5)
    emit(onEvent, { type: 'result', payload: objectTable(records.slice(0, n)) })
    return
  }

  /* 9. 柱状图：按当前数据集给出模拟柱状图 */
  if (/\.plot\.bar\(|plt\.bar\(/.test(flat)) {
    emit(onEvent, { type: 'stdout', text: '柱状图画布已初始化，正在渲染…' })
    await delay()
    if (isSales) {
      const groups = new Map()
      SALES_DATA.forEach(r => {
        groups.set(r.门店, (groups.get(r.门店) ?? 0) + (r.销售额 ?? 0))
      })
      emit(onEvent, {
        type: 'result',
        payload: {
          kind: 'bar',
          title: '门店总销售额对比（元）',
          labels: [...groups.keys()],
          series: [{ name: '总销售额', data: [...groups.values()] }],
        },
      })
    } else {
      emit(onEvent, {
        type: 'result',
        payload: {
          kind: 'bar',
          title: '每日成交量对比（手）',
          labels: STOCK_DATA.map(r => r.date.slice(5)),
          series: [{ name: '成交量', data: STOCK_DATA.map(r => r.volume) }],
        },
      })
    }
    return
  }

  /* 10. matplotlib 折线图 */
  if (/plt\.|matplotlib/.test(flat)) {
    emit(onEvent, { type: 'stdout', text: 'Figure(1)：画布已初始化，渲染 24 个数据点…' })
    await delay()
    emit(onEvent, { type: 'result', payload: stockChartPayload() })
    return
  }

  /* 11. for 循环 + print */
  const forM = code.match(/for\s+(\w+)\s+in\s+range\((\d+)\)\s*:/)
  if (forM) {
    const bodyLines = code.split('\n').filter(l => /^\s+/.test(l))
    const printLine = bodyLines.find(l => l.trim().startsWith('print'))
    const n = Number(forM[2])
    for (let i = 0; i < n; i++) {
      const text = printLine
        ? evalPrintArgs(printLine.trim().replace(/^print\(|\)$/g, ''), vars, { [forM[1]]: i })
        : ''
      emit(onEvent, { type: 'stdout', text })
      await delay(200)
    }
    return
  }

  /* 12. 纯赋值单元格 */
  const nonComment = lines.filter(l => l && !l.startsWith('#'))
  if (nonComment.every(l => parseAssignment(l))) {
    for (const l of nonComment) {
      const a = parseAssignment(l)
      const v = inferValue(a.rhs, vars)
      vars.set(a.name, v)
      emit(onEvent, { type: 'info', text: `变量 ${a.name} 已写入内核（${v.type}）` })
      await delay(140)
    }
    return
  }

  /* 14. print 输出 */
  const printM = code.match(/print\((.*)\)/s)
  if (printM) {
    emit(onEvent, { type: 'stdout', text: evalPrintArgs(printM[1], vars) })
    return
  }

  /* 15. 简单数值表达式 */
  if (/^-?\d[\d.\s]*[+\-*/]\s*-?\d/.test(flat)) {
    const val = Function(`"use strict"; return (${flat})`)()
    emit(onEvent, { type: 'result', payload: { kind: 'text', value: String(val) } })
    return
  }

  /* 16. 兜底：不编造结果 */
  emit(onEvent, {
    type: 'info',
    text: '该单元格未内置模拟脚本，演示环境不真实执行代码，可从「示例」选择内置场景。',
  })
}

/* ---------------- 内核工厂 ---------------- */

export function createKernel() {
  let execCount = 0
  const vars = new Map()
  let timers = new Set()
  let cancelled = false
  let running = false
  const dataset = { current: 'stock' }

  const delay = ms => new Promise(resolve => {
    const t = setTimeout(() => { timers.delete(t); resolve() }, ms)
    timers.add(t)
  })

  const emit = (onEvent, ev) => { if (!cancelled) onEvent(ev) }

  async function run(rawCode, onEvent) {
    const code = (rawCode ?? '').trim()
    if (running) return { skipped: true }
    running = true
    cancelled = false
    const started = performance.now()
    execCount += 1
    const no = execCount

    try {
      if (!code) {
        emit(onEvent, { type: 'info', text: '空单元格，未执行任何内容。' })
      } else {
        await playScenario(code, onEvent, { vars, emit, delay, dataset })
      }
    } catch (e) {
      if (!cancelled) emit(onEvent, { type: 'error', ...e })
    }

    const ms = Math.max(140, Math.round(performance.now() - started))
    const memMB = Math.round(72 + Math.min(ms * 0.3, 380))
    if (!cancelled) emit(onEvent, { type: 'done', no, ms, memMB })
    running = false
    return { no, ms, memMB, cancelled }
  }

  function interrupt() {
    cancelled = true
    timers.forEach(clearTimeout)
    timers.clear()
  }

  function reset() {
    interrupt()
    execCount = 0
    vars.clear()
    dataset.current = 'stock'
    running = false
  }

  function getVars() {
    return [...vars.entries()].map(([name, v]) => ({ name, ...v }))
  }

  return { run, interrupt, reset, getVars, get running() { return running } }
}
