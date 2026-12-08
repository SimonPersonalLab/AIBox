import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Play, Square, RotateCcw, Trash2, Terminal, ChevronDown, ChevronUp,
  Keyboard, BookOpen, Database, Cpu, Folder, FolderOpen,
  FileText, Download, HelpCircle, Code2, CheckCircle2, Flag, Copy,
  Plus, FolderPlus, FilePlus, StickyNote, Pencil, X, Variable,
} from 'lucide-react'
import { createKernel, KERNEL_VERSION, MEM_LIMIT_MB } from '../../lib/fakeKernel'
import { createNotebook } from '../../lib/sandbox/NotebookKernel'
import { LAB_REGISTRY, LAB_ORDER, pickInitialLab } from '../../lib/sandbox/labs'
import {
  LogView, ProgressView, ToolCallView, ResultView, MarkdownBlocks,
} from '../../lib/sandbox/outputs'
import { useApp } from '../../context'

/* 本地持久化键（按实验隔离） */
const LS_LAB_EDITS = 'aibox-sandbox-lab-edits'
const LS_FREE_CODE = 'aibox-sandbox-free-code'

const IN_TIP =
  'In [n] 是 Jupyter 的执行序号：括号里的数字表示这是第几次运行，数字越大运行得越晚；未运行时括号为空。'

const editsKey = id => `${LS_LAB_EDITS}-${id}`
function loadEdits(id) {
  try { return JSON.parse(localStorage.getItem(editsKey(id))) ?? {} }
  catch { return {} }
}

/* ============================================================
 * 通用输出分发
 * ============================================================ */

function CellOutput({ out }) {
  if (out.kind === 'log') return <LogView level={out.level} text={out.text} />
  if (out.kind === 'progress') return <ProgressView {...out} />
  if (out.kind === 'tool') return <ToolCallView {...out} />
  if (out.kind === 'result') return <ResultView payload={out.payload} />
  return null
}

/* ============================================================
 * 实验代码单元格
 * ============================================================ */

function CodeCell({ cell, state, running, value, onChange, onRun }) {
  const { toast } = useApp()
  const taRef = useRef(null)
  const gutterRef = useRef(null)
  const lineCount = value.split('\n').length

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast('代码已复制到剪贴板')
    } catch {
      toast('复制失败，请手动选择代码复制', 'warn')
    }
  }

  const statusBadge = {
    idle: <span className="badge-locked">待运行</span>,
    running: <span className="badge-doing">运行中</span>,
    done: <span className="badge-ok">成功</span>,
    cancelled: <span className="badge-bad">已中断</span>,
  }[state.status]

  const insertAtCursor = text => {
    const ta = taRef.current
    const start = ta.selectionStart, end = ta.selectionEnd
    onChange(value.slice(0, start) + text + value.slice(end))
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = start + text.length
    })
  }

  const onKeyDown = e => {
    if (e.key === 'Tab') { e.preventDefault(); insertAtCursor('    '); return }
    if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey)) {
      e.preventDefault(); onRun(); return
    }
    if (e.key === 'Enter') {
      const before = e.target.value.slice(0, e.target.selectionStart)
      const curLine = before.split('\n').pop()
      const base = curLine.match(/^\s*/)?.[0] ?? ''
      const extra = curLine.trimEnd().endsWith(':') ? '    ' : ''
      e.preventDefault(); insertAtCursor('\n' + base + extra)
    }
  }

  return (
    <div id={`nb-${cell.id}`} className="glass scroll-mt-[70px] overflow-hidden">
      <div className="border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Terminal size={13} className="text-indigo-300" />
          <span className="badge-pri">代码</span>
          <b className="text-[12.5px] text-white">{cell.stepTitle}</b>
          <span className="num inline-flex items-center gap-1 text-[11px] text-faint">
            In [{state.no ?? ' '}]
            <HelpCircle size={11} title={IN_TIP} className="cursor-help" />
          </span>
          {statusBadge}
          <button
            onClick={copyCode}
            className="btn-ghost ml-auto px-2.5 py-1.5 text-[11.5px]">
            <Copy size={12} /> 复制
          </button>
          <button
            onClick={onRun}
            disabled={running}
            className="btn-gradient px-3 py-1.5 text-[11.5px] disabled:cursor-not-allowed disabled:opacity-50">
            <Play size={12} /> 运行
          </button>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-mut">{cell.stepDesc}</p>
      </div>
      <div className="flex">
        <div ref={gutterRef}
          className="num select-none overflow-hidden border-r border-line bg-white/[0.02] px-2.5 py-3 text-right text-[12.5px] leading-[1.7] text-faint">
          {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <textarea
          ref={taRef}
          value={value}
          onChange={e => onChange(e.target.value)}
          onScroll={() => { gutterRef.current.scrollTop = taRef.current.scrollTop }}
          onKeyDown={onKeyDown}
          spellCheck={false}
          rows={Math.max(3, lineCount)}
          className="min-h-[90px] flex-1 resize-y bg-transparent px-3.5 py-3 font-mono text-[12.5px] leading-[1.7] text-slate-200 outline-none"
        />
      </div>
      {state.outputs.length > 0 && (
        <div className="space-y-2.5 border-t border-line px-4 py-3">
          {state.outputs.map((o, i) => <CellOutput key={i} out={o} />)}
        </div>
      )}
    </div>
  )
}

/* ---------------- .ipynb 导出 ---------------- */

function toSourceLines(text) {
  const parts = text.split('\n')
  return parts.map((l, i) => (i < parts.length - 1 ? `${l}\n` : l))
}

function markdownToSource(blocks) {
  const lines = []
  blocks.forEach(b => {
    if (b.h) lines.push(`## ${b.h}\n`)
    if (b.p) lines.push(`${b.p}\n`)
    if (b.list) b.list.forEach(l => lines.push(`- ${l}\n`))
    if (b.callout) lines.push(`> ${b.callout}\n`)
    if (b.concept) lines.push(`> ${b.concept}\n`)
    if (b.expected) b.expected.forEach(l => lines.push(`- ${l}\n`))
  })
  return lines
}

function exportIpynb(lab, cellState, edits) {
  const cells = lab.cells.map(cell => {
    if (cell.type === 'markdown') {
      return { cell_type: 'markdown', metadata: {}, source: markdownToSource(cell.blocks) }
    }
    const st = cellState[cell.id]
    const outputs = (st?.outputs ?? [])
      .filter(o => o.kind === 'log' && o.level !== 'info')
      .map(o => ({
        output_type: 'stream',
        name: o.level === 'warn' ? 'stderr' : 'stdout',
        text: [`${o.text}\n`],
      }))
    return {
      cell_type: 'code',
      execution_count: st?.no ?? null,
      metadata: {},
      outputs,
      source: toSourceLines(edits[cell.id] ?? cell.source),
    }
  })

  const nb = {
    cells,
    metadata: {
      kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
      language_info: { name: 'python', version: '3.11.9' },
    },
    nbformat: 4,
    nbformat_minor: 5,
  }

  const blob = new Blob([JSON.stringify(nb, null, 1)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${lab.id}.ipynb`
  a.click()
  URL.revokeObjectURL(url)
}

/* ============================================================
 * 实验 Notebook 页面（含实验选择器 + 顶部步骤导航）
 * ============================================================ */

const initialCellState = lab =>
  Object.fromEntries(lab.cells.map(c => [c.id, {
    status: 'idle', no: null, outputs: [],
  }]))

function LabNotebook() {
  const { toast } = useApp()
  const [labId, setLabId] = useState(pickInitialLab)
  const lab = LAB_REGISTRY[labId]
  const nbRef = useRef(createNotebook(lab))
  const [cellState, setCellState] = useState(initialCellState(lab))
  const [running, setRunning] = useState(false)
  const [edits, setEdits] = useState(() => loadEdits(labId))
  const [selectorOpen, setSelectorOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(editsKey(labId), JSON.stringify(edits))
  }, [edits, labId])

  const switchLab = id => {
    if (id === labId || running) return
    nbRef.current.interrupt()
    const next = LAB_REGISTRY[id]
    nbRef.current = createNotebook(next)
    setCellState(initialCellState(next))
    setEdits(loadEdits(id))
    setLabId(id)
    setSelectorOpen(false)
    toast(`已切换到 ${id} 实验`)
  }

  const handleEvent = ev => {
    setCellState(prev => {
      const cs = prev[ev.cellId]
      if (!cs) return prev
      if (ev.type === 'cell-start') {
        return { ...prev, [ev.cellId]: { status: 'running', no: ev.no, outputs: [] } }
      }
      if (ev.type === 'cell-done') {
        return { ...prev, [ev.cellId]: { ...cs, status: ev.status, no: ev.no } }
      }
      let outputs = cs.outputs
      if (ev.type === 'log') {
        outputs = [...outputs, { kind: 'log', level: ev.level, text: ev.text }]
      } else if (ev.type === 'progress-start') {
        outputs = [...outputs, { kind: 'progress', label: ev.label, pct: 0, done: false }]
      } else if (ev.type === 'progress-update') {
        let last = -1
        outputs.forEach((o, i) => { if (o.kind === 'progress') last = i })
        outputs = outputs.map((o, i) =>
          i === last ? { ...o, pct: ev.pct, done: ev.pct >= 100 } : o)
      } else if (ev.type === 'tool') {
        outputs = [...outputs, {
          kind: 'tool', name: ev.name, params: ev.params,
          returns: ev.returns, latency: ev.latency,
        }]
      } else if (ev.type === 'result') {
        outputs = [...outputs, { kind: 'result', payload: ev.payload }]
      }
      return { ...prev, [ev.cellId]: { ...cs, outputs } }
    })
  }

  const runCell = async id => {
    if (running) return
    /* 前置依赖：前面的代码格必须已完成，防止跳过步骤直接运行 */
    const codeCells = lab.cells.filter(c => c.type === 'code')
    const idx = codeCells.findIndex(c => c.id === id)
    const missing = codeCells.slice(0, idx).find(c => cellState[c.id].status !== 'done')
    if (missing) {
      toast(`请先完成「${missing.stepTitle}」再运行本步骤`, 'warn')
      return
    }
    setRunning(true)
    await nbRef.current.runCell(id, handleEvent)
    setRunning(false)
  }

  const runAll = async () => {
    if (running) return
    setRunning(true)
    await nbRef.current.runAll(handleEvent)
    setRunning(false)
    toast('已按顺序运行全部单元格')
  }

  const interrupt = () => {
    nbRef.current.interrupt()
    setRunning(false)
    toast('已发送中断信号（SIGINT）', 'warn')
  }

  const restart = () => {
    nbRef.current.interrupt()
    nbRef.current = createNotebook(lab)
    setCellState(initialCellState(lab))
    setRunning(false)
    toast('Notebook 已重启，输出已清空')
  }

  const resetEdits = () => {
    setEdits({})
    toast('代码已恢复为模板初始版本')
  }

  /* 顶部横向步骤导航：一个步骤一个 chip，讲解段与代码格合并展示 */
  const nav = [{ key: 'intro', targetId: lab.cells[0].id, kind: 'intro', label: '实验介绍' }]
  lab.cells.forEach((c, i) => {
    if (c.type !== 'code') return
    const prev = lab.cells[i - 1]
    nav.push({
      key: c.id,
      targetId: prev?.type === 'markdown' ? prev.id : c.id,
      kind: 'step',
      label: c.stepTitle,
      status: cellState[c.id].status,
    })
  })
  nav.push({
    key: 'conclusion',
    targetId: lab.cells[lab.cells.length - 1].id,
    kind: 'conclusion',
    label: '实验结论',
  })

  const execCount = useMemo(
    () => Object.values(cellState).filter(c => c.status !== 'idle').length,
    [cellState],
  )
  const codeTotal = lab.cells.filter(c => c.type === 'code').length

  const contextRows = [
    ['当前实验', lab.id],
    ['代码格', `${codeTotal} 个`],
    ['上下文', 'URL 参数或默认实验'],
  ]
  const kernelRows = [
    ['内核版本', KERNEL_VERSION],
    ['内存限额', `${MEM_LIMIT_MB} MB`],
    ['单元格', `${execCount}/${codeTotal} 已执行`],
    ['运行状态', running ? '执行中' : '空闲'],
  ]

  const navDot = n => {
    if (n.kind !== 'step') return 'bg-cyan-400'
    if (n.status === 'done') return 'bg-emerald-400'
    if (n.status === 'running') return 'animate-pulse bg-amber-400'
    if (n.status === 'cancelled') return 'bg-rose-400'
    return 'bg-faint'
  }

  return (
    <div>
      {/* 工具栏：实验选择 + 操作（固定单行、不产生滚动容器，六个实验布局一致） */}
      <div className="glass mb-4 flex items-center gap-3 px-4 py-3">
        <div className="relative w-64 shrink-0">
          <button className="btn-ghost w-full" onClick={() => setSelectorOpen(v => !v)}>
            <BookOpen size={13} className="shrink-0" />
            <b className="min-w-0 flex-1 truncate text-left text-[12.5px]">{lab.id} · {lab.title}</b>
            <ChevronDown size={12} className="shrink-0" />
          </button>
          {selectorOpen && (
            <div className="absolute left-0 z-30 mt-1.5 w-full rounded-xl border border-line bg-ink-3/95 p-1.5 shadow-card backdrop-blur">
              {LAB_ORDER.map(id => (
                <button key={id}
                  onClick={() => switchLab(id)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.06]">
                  <span className="num text-[11px] text-faint">{id}</span>
                  <span className="flex-1 text-[12px] text-slate-300">{LAB_REGISTRY[id].title}</span>
                  {id === labId && <CheckCircle2 size={13} className="text-emerald-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="num hidden min-w-0 flex-1 truncate text-[11px] text-faint xl:block">{lab.subtitle}</span>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button className="btn-ghost" onClick={() => exportIpynb(lab, cellState, edits)}>
            <Download size={13} /> 导出 .ipynb
          </button>
          <button className="btn-ghost" onClick={resetEdits}>
            <RotateCcw size={13} /> 恢复模板
          </button>
          {running
            ? <button className="btn-ghost !text-rose-300" onClick={interrupt}>
                <Square size={13} /> 中断
              </button>
            : <button className="btn-gradient" onClick={runAll}>
                <Play size={13} /> 运行全部
              </button>}
          <button className="btn-ghost" onClick={restart}>
            <RotateCcw size={13} /> 重启
          </button>
        </div>
      </div>

      {/* 顶部步骤导航（点击跳转） */}
      <div className="glass mb-4 overflow-x-auto px-3 py-2.5">
        <div className="flex min-w-max items-center gap-1">
          {nav.map((n, i) => (
            <span key={n.key} className="flex items-center">
              <button
                onClick={() => document.getElementById(`nb-${n.targetId}`)
                  ?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] text-mut transition-colors hover:bg-white/[0.06] hover:text-white">
                {n.kind === 'intro' && <BookOpen size={11} className="text-cyan-300" />}
                {n.kind === 'conclusion' && <Flag size={11} className="text-cyan-300" />}
                {n.kind === 'step' && <span className={`h-1.5 w-1.5 rounded-full ${navDot(n)}`} />}
                {n.label}
              </button>
              {i < nav.length - 1 && <ChevronDown size={11} className="-rotate-90 text-faint" />}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="min-w-0 space-y-3.5">
          {lab.cells.map((cell, idx) =>
            cell.type === 'markdown' ? (
              <div key={cell.id} id={`nb-${cell.id}`}
                className="glass scroll-mt-[70px] px-5 py-4">
                {idx > 0 && idx < lab.cells.length - 1 && (
                  <span className="badge-info mb-2.5">讲解</span>
                )}
                <MarkdownBlocks blocks={cell.blocks} />
              </div>
            ) : (
              <CodeCell
                key={cell.id}
                cell={cell}
                state={cellState[cell.id]}
                running={running}
                value={edits[cell.id] ?? cell.source}
                onChange={v => setEdits(e => ({ ...e, [cell.id]: v }))}
                onRun={() => runCell(cell.id)}
              />
            ),
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass p-4">
            <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-white">
              <Database size={14} className="text-cyan-300" /> 实验上下文
            </h4>
            <dl className="space-y-2">
              {contextRows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2 text-[12px]">
                  <dt className="text-faint">{k}</dt>
                  <dd className="num truncate text-slate-300">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="glass p-4">
            <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-white">
              <Cpu size={14} className="text-indigo-300" /> 内核状态
            </h4>
            <dl className="space-y-2">
              {kernelRows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2 text-[12px]">
                  <dt className="text-faint">{k}</dt>
                  <dd className="num shrink-0 text-slate-300">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
 * 自由沙箱：可自由增删的多块 Notebook
 * 一个共享内核，变量跨块保留；每块独立运行、独立输出
 * ============================================================ */

const LS_FREE_CELLS = 'aibox-sandbox-free-cells'
const LS_FREE_FS = 'aibox-sandbox-free-fs'

/* 内置工作目录文件 */
const BUILTIN_FILES = [
  {
    name: 'sales_dirty.csv', size: '1.2 KB', type: 'csv', builtin: true,
    read: 'df = pd.read_csv("data/sales_dirty.csv")\ndf',
  },
  {
    name: 'stock_daily.csv', size: '1.0 KB', type: 'csv', builtin: true,
    read: 'df = pd.read_csv("data/stock_daily.csv")\ndf',
  },
  { name: 'README.md', size: '0.6 KB', type: 'md', builtin: true },
]

const README_TEXT = [
  '# AIBox 沙箱工作目录',
  'data/ 目录存放课程数据集 CSV 文件',
  '在代码块中用 pd.read_csv("data/文件名") 读取数据',
  '演示环境所有结果均为模拟输出，不真实执行',
]

const SNIPPET_GROUPS = [
  {
    group: '快速上手',
    items: [
      { label: 'Hello 输出', code: 'print("你好，AIBox Jupyter 沙箱")' },
      { label: '变量与运算', code: 'a = 10\nb = 3.5\nprint("a + b =", a + b)' },
    ],
  },
  {
    group: '数据读取',
    items: [
      {
        label: '读取门店数据',
        code: 'import pandas as pd\n\ndf = pd.read_csv("data/sales_dirty.csv")\nprint(df.head())',
      },
      {
        label: '读取股票数据',
        code: 'import pandas as pd\n\ndf = pd.read_csv("data/stock_daily.csv")\ndf',
      },
    ],
  },
  {
    group: '数据探索',
    items: [
      { label: '描述统计 describe', code: 'df.describe()' },
      { label: '门店频次 value_counts', code: 'df["门店"].value_counts()' },
      { label: '分组汇总 groupby', code: 'df.groupby("门店")["销售额"].sum()' },
    ],
  },
  {
    group: '可视化',
    items: [
      { label: '柱状图', code: 'df["销售额"].plot.bar()' },
      {
        label: '折线走势图',
        code: 'import matplotlib.pyplot as plt\n\nplt.plot(df["close"])\nplt.show()',
      },
    ],
  },
  {
    group: '流程与报错',
    items: [
      { label: '循环打印', code: 'for i in range(3):\n    print("第", i, "次实验")' },
      { label: 'NameError 演示', code: 'print(unknown_var)' },
      { label: '语法错误演示', code: 'print("括号没闭合"' },
    ],
  },
]

/* 假内核事件 -> 单元格输出 */
function applyKernelEvent(cell, ev) {
  if (ev.type === 'result') {
    return { ...cell, outputs: [...cell.outputs, { kind: 'result', payload: ev.payload }] }
  }
  if (ev.type === 'error') {
    return { ...cell, outputs: [...cell.outputs, { kind: 'error', ...ev }] }
  }
  if (ev.type === 'info' || ev.type === 'stdout' || ev.type === 'stderr') {
    const level = ev.type === 'stderr' ? 'warn' : (ev.type === 'info' ? 'info' : 'ok')
    return { ...cell, outputs: [...cell.outputs, { kind: 'log', level, text: ev.text }] }
  }
  return cell
}

/* 注释块的极简 Markdown 解析（标题 / 列表 / 段落） */
function parseNoteBlocks(text) {
  const blocks = []
  text.split('\n').forEach(line => {
    const h = line.match(/^#{1,3}\s+(.*)/)
    if (h) { blocks.push({ h: h[1] }); return }
    if (line.startsWith('- ')) {
      const last = blocks[blocks.length - 1]
      if (last && last.list) last.list.push(line.slice(2))
      else blocks.push({ list: [line.slice(2)] })
      return
    }
    if (line.trim()) {
      const last = blocks[blocks.length - 1]
      if (last && last.p) last.p += ` ${line.trim()}`
      else blocks.push({ p: line })
    }
  })
  return blocks
}

function loadCustomFs() {
  try { return JSON.parse(localStorage.getItem(LS_FREE_FS)) ?? [] } catch { return [] }
}

/* 生成不会与历史存档撞键的唯一 id（计数器重载会重置，故用时间戳+随机串） */
function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function buildInitialCells() {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_FREE_CELLS))
    if (Array.isArray(saved) && saved.length) {
      return saved.map(c => (c.type === 'note'
        ? { id: c.id, type: 'note', source: c.source, editing: false }
        : {
            id: c.id, type: 'code', source: c.source,
            status: 'idle', no: null, outputs: [], ms: null, memMB: null,
          }))
    }
  } catch { /* 忽略损坏的存档 */ }
  // 迁移旧版单编辑器内容
  const old = localStorage.getItem(LS_FREE_CODE)
  return [{
    id: 'init-0', type: 'code',
    source: old ?? 'print("你好，AIBox Jupyter 沙箱")',
    status: 'idle', no: null, outputs: [], ms: null, memMB: null,
  }]
}

/* 头部小图标按钮 */
function IconBtn({ children, title, onClick }) {
  return (
    <button title={title} onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded-lg text-faint transition-colors hover:bg-white/[0.07] hover:text-white">
      {children}
    </button>
  )
}

/* 自由代码块 */
function FreeCodeCellView({
  cell, codeIndex, busy, onRun, onRunTo, onMove, onDelete, onChange,
  onAddNote, onAddCode,
}) {
  const { toast } = useApp()
  const taRef = useRef(null)
  const gutterRef = useRef(null)
  const lineCount = cell.source.split('\n').length

  const statusBadge = {
    idle: <span className="badge-locked">未运行</span>,
    running: <span className="badge-doing">执行中</span>,
    done: <span className="badge-ok">成功</span>,
    error: <span className="badge-bad">报错</span>,
    cancelled: <span className="badge-locked">已中断</span>,
  }[cell.status]

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(cell.source)
      toast('代码已复制到剪贴板')
    } catch { toast('复制失败', 'warn') }
  }

  const insertAtCursor = text => {
    const ta = taRef.current
    const start = ta.selectionStart, end = ta.selectionEnd
    onChange(cell.id, cell.source.slice(0, start) + text + cell.source.slice(end))
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = start + text.length
    })
  }

  const onKeyDown = e => {
    if (e.key === 'Tab') { e.preventDefault(); insertAtCursor('    '); return }
    if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey)) {
      e.preventDefault(); onRun(cell.id); return
    }
    if (e.key === 'Enter') {
      const before = e.target.value.slice(0, e.target.selectionStart)
      const curLine = before.split('\n').pop()
      const base = curLine.match(/^\s*/)?.[0] ?? ''
      const extra = curLine.trimEnd().endsWith(':') ? '    ' : ''
      e.preventDefault(); insertAtCursor('\n' + base + extra)
    }
  }

  return (
    <div id={`nb-${cell.id}`} className="glass scroll-mt-[70px] overflow-hidden">
      <div className="border-b border-line px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Terminal size={13} className="text-indigo-300" />
          <span className="badge-pri">代码</span>
          <b className="text-[12.5px] text-white">代码块 {codeIndex}</b>
          <span className="num inline-flex items-center gap-1 text-[11px] text-faint">
            In [{cell.no ?? ' '}]
            <HelpCircle size={11} title={IN_TIP} className="cursor-help" />
          </span>
          {statusBadge}
          <div className="ml-auto flex items-center gap-1">
            <button className="btn-ghost px-2.5 py-1.5 text-[11px]"
              title="从上到下依次运行，直到本块"
              onClick={() => onRunTo(cell.id)} disabled={busy}>
              <Play size={11} /> 到此处
            </button>
            <button className="btn-gradient px-3 py-1.5 text-[11.5px]"
              onClick={() => onRun(cell.id)} disabled={busy}>
              <Play size={12} /> 运行
            </button>
            <IconBtn title="在下方加注释" onClick={() => onAddNote(cell.id)}>
              <StickyNote size={12} />
            </IconBtn>
            <IconBtn title="在下方加代码块" onClick={() => onAddCode(cell.id)}>
              <Plus size={12} />
            </IconBtn>
            <IconBtn title="复制" onClick={copyCode}><Copy size={12} /></IconBtn>
            <IconBtn title="上移" onClick={() => onMove(cell.id, -1)}><ChevronUp size={12} /></IconBtn>
            <IconBtn title="下移" onClick={() => onMove(cell.id, 1)}><ChevronDown size={12} /></IconBtn>
            <IconBtn title="删除" onClick={() => onDelete(cell.id)}><Trash2 size={12} /></IconBtn>
          </div>
        </div>
      </div>
      <div className="flex">
        <div ref={gutterRef}
          className="num select-none overflow-hidden border-r border-line bg-white/[0.02] px-2.5 py-3 text-right text-[12.5px] leading-[1.7] text-faint">
          {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <textarea
          ref={taRef}
          value={cell.source}
          onChange={e => onChange(cell.id, e.target.value)}
          onScroll={() => { gutterRef.current.scrollTop = taRef.current.scrollTop }}
          onKeyDown={onKeyDown}
          spellCheck={false}
          rows={Math.max(6, lineCount)}
          className="min-h-[150px] flex-1 resize-y bg-transparent px-3.5 py-3 font-mono text-[12.5px] leading-[1.7] text-slate-200 outline-none"
        />
      </div>
      {cell.outputs.length > 0 && (
        <div className="space-y-2.5 border-t border-line px-4 py-3">
          {cell.outputs.map((o, i) => (
            o.kind === 'error' ? (
              <pre key={i}
                className="whitespace-pre-wrap rounded-lg border border-rose-400/20 bg-rose-500/[0.06] px-3 py-2 font-mono text-[11.5px] leading-relaxed text-rose-300">
                {o.traceback}
              </pre>
            ) : <CellOutput key={i} out={o} />
          ))}
          {cell.ms != null && (
            <p className="num text-[10.5px] text-faint">
              耗时 {cell.ms}ms · 内存 {cell.memMB}MB
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/* 自由注释块 */
function FreeNoteCellView({
  cell, onMove, onDelete, onChange, onToggleEdit, onAddNote, onAddCode,
}) {
  return (
    <div id={`nb-${cell.id}`} className="glass scroll-mt-[70px] overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2">
        <StickyNote size={13} className="text-amber-300" />
        <span className="badge-doing">注释</span>
        <b className="text-[12.5px] text-white">文字块</b>
        <div className="ml-auto flex items-center gap-1">
          <IconBtn title={cell.editing ? '完成编辑' : '编辑'}
            onClick={() => onToggleEdit(cell.id)}>
            {cell.editing ? <CheckCircle2 size={12} /> : <Pencil size={12} />}
          </IconBtn>
          <IconBtn title="在下方加注释" onClick={() => onAddNote(cell.id)}>
            <StickyNote size={12} />
          </IconBtn>
          <IconBtn title="在下方加代码块" onClick={() => onAddCode(cell.id)}>
            <Plus size={12} />
          </IconBtn>
          <IconBtn title="上移" onClick={() => onMove(cell.id, -1)}><ChevronUp size={12} /></IconBtn>
          <IconBtn title="下移" onClick={() => onMove(cell.id, 1)}><ChevronDown size={12} /></IconBtn>
          <IconBtn title="删除" onClick={() => onDelete(cell.id)}><Trash2 size={12} /></IconBtn>
        </div>
      </div>
      {cell.editing ? (
        <textarea
          value={cell.source}
          onChange={e => onChange(cell.id, e.target.value)}
          rows={4} autoFocus
          placeholder="在这里写注释，支持 Markdown 标题（#）、列表（- ）等"
          className="w-full resize-y bg-transparent px-4 py-3 text-[12.5px] leading-relaxed text-slate-200 outline-none"
        />
      ) : cell.source.trim() ? (
        <div className="px-5 py-3">
          <MarkdownBlocks blocks={parseNoteBlocks(cell.source)} />
        </div>
      ) : (
        <p className="px-5 py-3 text-[11.5px] text-faint">空注释块，点击右上角铅笔编辑</p>
      )}
    </div>
  )
}

function FreeSandbox() {
  const { toast } = useApp()
  const kernelRef = useRef(null)
  if (!kernelRef.current) kernelRef.current = createKernel()

  const [cells, setCells] = useState(buildInitialCells)
  const [busy, setBusy] = useState(false)
  const [kernelVars, setKernelVars] = useState([])
  const [showSnippets, setShowSnippets] = useState(false)
  const [customFs, setCustomFs] = useState(loadCustomFs)
  const [showAddFile, setShowAddFile] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)
  const [fileForm, setFileForm] = useState({ dir: 'mywork', name: '', content: '' })

  /* 持久化：只存块内容，不存运行结果 */
  useEffect(() => {
    const slim = cells.map(c => ({ id: c.id, type: c.type, source: c.source }))
    localStorage.setItem(LS_FREE_CELLS, JSON.stringify(slim))
  }, [cells])

  useEffect(() => {
    localStorage.setItem(LS_FREE_FS, JSON.stringify(customFs))
  }, [customFs])

  const patchCell = (id, patch) =>
    setCells(cs => cs.map(c => (c.id === id ? { ...c, ...patch } : c)))

  const addCodeCell = (source = '') => {
    const id = genId('fc')
    setCells(cs => [...cs, {
      id, type: 'code', source,
      status: 'idle', no: null, outputs: [], ms: null, memMB: null,
    }])
    return id
  }

  const addNoteCell = () => {
    const id = genId('fn')
    setCells(cs => [...cs, { id, type: 'note', source: '', editing: true }])
  }

  const removeCell = id => setCells(cs => cs.filter(c => c.id !== id))

  const moveCell = (id, dir) => setCells(cs => {
    const i = cs.findIndex(c => c.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= cs.length) return cs
    const copy = [...cs]
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    return copy
  })

  /* 在指定块的正下方插入新块（注释块默认进入编辑态） */
  const insertBelow = (anchorId, type) => {
    const id = genId(type === 'note' ? 'fn' : 'fc')
    const newCell = type === 'note'
      ? { id, type: 'note', source: '', editing: true }
      : {
          id, type: 'code', source: '',
          status: 'idle', no: null, outputs: [], ms: null, memMB: null,
        }
    setCells(cs => {
      const i = cs.findIndex(c => c.id === anchorId)
      if (i < 0) return [...cs, newCell]
      const copy = [...cs]
      copy.splice(i + 1, 0, newCell)
      return copy
    })
  }

  /* 运行单个代码块；explicitSrc 用于刚新建即运行的场景 */
  const runCell = async (id, explicitSrc) => {
    if (busy) return
    const source = explicitSrc ?? cells.find(c => c.id === id)?.source
    if (source == null) return
    setBusy(true)
    patchCell(id, { status: 'running', outputs: [] })
    const res = await kernelRef.current.run(source, ev => {
      setCells(cs => cs.map(c => (c.id === id ? applyKernelEvent(c, ev) : c)))
    })
    setCells(cs => cs.map(c => {
      if (c.id !== id) return c
      if (res.cancelled) return { ...c, status: 'cancelled' }
      const errored = c.outputs.some(o => o.kind === 'error')
      return { ...c, status: errored ? 'error' : 'done', no: res.no, ms: res.ms, memMB: res.memMB }
    }))
    setKernelVars(kernelRef.current.getVars())
    setBusy(false)
  }

  /* 从上到下依次运行，直到 targetId 对应块 */
  const runTo = async targetId => {
    if (busy) return
    const idx = cells.findIndex(c => c.id === targetId)
    if (idx < 0) return
    const seq = cells.slice(0, idx + 1).filter(c => c.type === 'code')
    setBusy(true)
    for (const target of seq) {
      patchCell(target.id, { status: 'running', outputs: [] })
      const res = await kernelRef.current.run(target.source, ev => {
        setCells(cs => cs.map(c => (c.id === target.id ? applyKernelEvent(c, ev) : c)))
      })
      setCells(cs => cs.map(c => {
        if (c.id !== target.id) return c
        if (res.cancelled) return { ...c, status: 'cancelled' }
        const errored = c.outputs.some(o => o.kind === 'error')
        return { ...c, status: errored ? 'error' : 'done', no: res.no, ms: res.ms, memMB: res.memMB }
      }))
      if (res.cancelled) break
    }
    setKernelVars(kernelRef.current.getVars())
    setBusy(false)
  }

  const runAll = () => {
    const last = cells[cells.length - 1]
    if (last) runTo(last.id)
  }

  const interrupt = () => {
    kernelRef.current.interrupt()
    toast('已发送中断信号（SIGINT）', 'warn')
  }

  const restart = () => {
    kernelRef.current.reset()
    setCells(cs => cs.map(c => (c.type === 'code'
      ? { ...c, status: 'idle', no: null, outputs: [], ms: null, memMB: null }
      : c)))
    setKernelVars([]); setBusy(false)
    toast('内核已重启，变量与输出已清空')
  }

  /* 只清空输出，不重置内核变量 */
  const clearOutputs = () => {
    setCells(cs => cs.map(c => (c.type === 'code'
      ? { ...c, status: 'idle', no: null, outputs: [], ms: null, memMB: null }
      : c)))
    toast('全部输出已清空，内核变量保留')
  }

  /* 导出自由沙箱为 .ipynb（nbformat 4.5） */
  const exportFreeNotebook = () => {
    const nbCells = cells.map(c => {
      if (c.type === 'note') {
        return { cell_type: 'markdown', metadata: {}, source: toSourceLines(c.source) }
      }
      const outputs = c.outputs
        .filter(o => o.kind === 'log' && o.level !== 'info')
        .map(o => ({
          output_type: 'stream',
          name: o.level === 'warn' ? 'stderr' : 'stdout',
          text: [`${o.text}\n`],
        }))
      return {
        cell_type: 'code',
        execution_count: c.no ?? null,
        metadata: {},
        outputs,
        source: toSourceLines(c.source),
      }
    })
    const nb = {
      cells: nbCells,
      metadata: {
        kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
        language_info: { name: 'python', version: KERNEL_VERSION },
      },
      nbformat: 4, nbformat_minor: 5,
    }
    const blob = new Blob([JSON.stringify(nb, null, 1)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'free_sandbox.ipynb'
    a.click()
    URL.revokeObjectURL(url)
    toast('已导出当前自由沙箱 Notebook')
  }

  /* 新建代码块并立即运行（文件面板"读取并运行"） */
  const addAndRun = async src => {
    const id = genId('fc')
    setCells(cs => [...cs, {
      id, type: 'code', source: src,
      status: 'idle', outputs: [], no: null, ms: null, memMB: null,
    }])
    await new Promise(r => setTimeout(r, 120))
    runCell(id, src)
  }

  const submitCustomFile = () => {
    const name = fileForm.name.trim()
    if (!name) { toast('请填写文件名', 'warn'); return }
    const dir = fileForm.dir.trim() || 'mywork'
    const size = fileForm.content
      ? `${Math.max(0.1, fileForm.content.length / 1024).toFixed(1)} KB` : '0.1 KB'
    setCustomFs(fs => [...fs, {
      dir, name, size, content: fileForm.content,
      read: `df = pd.read_csv("${dir}/${name}")\ndf`,
    }])
    setFileForm({ dir, name: '', content: '' })
    setShowAddFile(false)
    toast(`文件已挂载到 ${dir}/ 目录`)
  }

  /* 代码块序号映射（注释块不占号） */
  const codeIndexMap = {}
  let codeCounter = 0
  cells.forEach(c => { if (c.type === 'code') codeIndexMap[c.id] = ++codeCounter })
  const customDirs = [...new Set(customFs.map(f => f.dir))]

  const infoRows = [
    ['内核版本', KERNEL_VERSION],
    ['内存限额', `${MEM_LIMIT_MB} MB`],
    ['代码块', String(codeCounter)],
    ['运行状态', busy ? '执行中' : '空闲'],
    ['执行模式', '前端模拟（无后端）'],
  ]

  const removeCustomFile = (dir, name) => {
    setCustomFs(fs => fs.filter(f => !(f.dir === dir && f.name === name)))
    toast('已移除挂载文件')
  }

  const fileRow = (f, onRemove) => (
    <div key={f.name} className="group flex items-center gap-1">
      <button onClick={() => setPreviewFile(f)}
        className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-1.5 py-1 text-[11.5px] text-slate-300 hover:bg-white/[0.06] hover:text-white">
        <FileText size={11} className="text-faint" />
        <span className="truncate">{f.name}</span>
      </button>
      {onRemove && (
        <button title="移除挂载"
          onClick={() => onRemove(f.dir, f.name)}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-faint opacity-0 transition-all hover:bg-rose-500/15 hover:text-rose-300 group-hover:opacity-100">
          <X size={11} />
        </button>
      )}
    </div>
  )

  return (
    <div>
      <div className="glass mb-4 flex flex-wrap items-center gap-3 px-4 py-3">
        <span className={`h-2 w-2 rounded-full ${busy
          ? 'animate-pulse bg-amber-400' : 'animate-pulse-dot bg-emerald-400'}`} />
        <b className="text-[13.5px] text-white">Jupyter 沙箱</b>
        <span className="num hidden text-[11.5px] text-faint min-[1280px]:inline">
          {KERNEL_VERSION} · 内存限额 {MEM_LIMIT_MB}MB
        </span>
        <span className={busy ? 'badge-doing' : 'badge-ok'}>
          {busy ? '内核执行中' : '内核空闲'}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button className="btn-ghost px-3 py-2 text-[12px]" onClick={addNoteCell}>
            <StickyNote size={13} /> 加注释
          </button>
          <button className="btn-ghost px-3 py-2 text-[12px]" onClick={() => addCodeCell()}>
            <Plus size={13} /> 加代码块
          </button>
          <div className="relative">
            <button className="btn-ghost px-3 py-2 text-[12px]"
              onClick={() => setShowSnippets(v => !v)}>
              <Code2 size={13} /> 代码片段 <ChevronDown size={12} />
            </button>
            {showSnippets && (
              <div className="absolute right-0 z-30 mt-1.5 max-h-[380px] w-56 overflow-y-auto rounded-xl border border-line bg-ink-3/95 p-1.5 shadow-card backdrop-blur">
                {SNIPPET_GROUPS.map(g => (
                  <div key={g.group}>
                    <div className="px-2.5 py-1 text-[10px] font-medium tracking-wider text-faint">
                      {g.group}
                    </div>
                    {g.items.map(ex => (
                      <button key={ex.label}
                        onClick={() => { addCodeCell(ex.code); setShowSnippets(false) }}
                        className="block w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white">
                        {ex.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
          <IconBtn title="导出 .ipynb" onClick={exportFreeNotebook}>
            <Download size={13} />
          </IconBtn>
          {busy
            ? <button className="btn-ghost px-3 py-2 !text-rose-300" onClick={interrupt}>
                <Square size={13} /> 中断
              </button>
            : <button className="btn-gradient px-3 py-2 text-[12px]" onClick={runAll}>
                <Play size={13} /> 运行全部
              </button>}
          <IconBtn title="清空输出（保留变量）" onClick={clearOutputs}>
            <Trash2 size={13} />
          </IconBtn>
          <button className="btn-ghost px-3 py-2 text-[12px]" onClick={restart}>
            <RotateCcw size={13} /> 重启
          </button>
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[230px_1fr]">
        {/* 工作目录面板 */}
        <div className="glass p-3 xl:sticky xl:top-[70px]">
          <div className="mb-2 flex items-center gap-1.5 px-1 text-[12.5px] font-bold text-white">
            <FolderOpen size={13} className="text-cyan-300" /> 工作目录
          </div>
          <div className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[11.5px] text-mut">
            <FolderOpen size={12} className="text-amber-300" /> data/
          </div>
          <div className="ml-3.5 space-y-0.5 border-l border-line pl-2">
            {BUILTIN_FILES.map(f => fileRow(f))}
          </div>
          {customDirs.map(dir => (
            <div key={dir}>
              <div className="mt-2 flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[11.5px] text-mut">
                <FolderOpen size={12} className="text-amber-300" /> {dir}/
              </div>
              <div className="ml-3.5 space-y-0.5 border-l border-line pl-2">
                {customFs.filter(f => f.dir === dir).map(f => fileRow(f, removeCustomFile))}
              </div>
            </div>
          ))}
          <button className="mt-2 flex w-full items-center gap-1.5 rounded-lg border border-dashed border-line px-2 py-1.5 text-[11px] text-mut transition-colors hover:border-indigo-400/40 hover:text-white"
            onClick={() => setShowAddFile(v => !v)}>
            <FolderPlus size={12} /> 挂载自定义目录
          </button>
          {showAddFile && (
            <div className="mt-2 space-y-2 rounded-lg border border-line bg-white/[0.02] p-2.5">
              <input className="input !py-1.5 text-[11.5px]" placeholder="目录名，如 mywork"
                value={fileForm.dir}
                onChange={e => setFileForm(f => ({ ...f, dir: e.target.value }))} />
              <input className="input !py-1.5 text-[11.5px]" placeholder="文件名，如 notes.csv"
                value={fileForm.name}
                onChange={e => setFileForm(f => ({ ...f, name: e.target.value }))} />
              <textarea className="input !py-1.5 text-[11.5px]" rows={3}
                placeholder="文件内容（可留空）"
                value={fileForm.content}
                onChange={e => setFileForm(f => ({ ...f, content: e.target.value }))} />
              <div className="flex gap-1.5">
                <button className="btn-gradient flex-1 px-2 py-1.5 text-[11px]"
                  onClick={submitCustomFile}>
                  <FilePlus size={11} /> 挂载
                </button>
                <button className="btn-ghost px-2 py-1.5 text-[11px]"
                  onClick={() => setShowAddFile(false)}>
                  <X size={11} />
                </button>
              </div>
            </div>
          )}
          <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
            演示环境为前端模拟挂载，不读取真实磁盘；刷新后保留
          </p>
        </div>

        {/* 块编辑区 */}
        <div className="min-w-0 space-y-4">
          {previewFile && (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-3">
              <div className="mb-2 flex items-center gap-2">
                <FileText size={13} className="text-cyan-300" />
                <b className="text-[12px] text-white">{previewFile.name}</b>
                <span className="num ml-auto text-[10.5px] text-faint">{previewFile.size}</span>
                <IconBtn title="关闭预览" onClick={() => setPreviewFile(null)}>
                  <X size={12} />
                </IconBtn>
              </div>
              {previewFile.type === 'md' ? (
                <pre className="whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-slate-300">
                  {README_TEXT.join('\n')}
                </pre>
              ) : (
                <div className="space-y-2">
                  {previewFile.content && (
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-white/[0.03] px-3 py-2 font-mono text-[11.5px] leading-relaxed text-slate-300">
                      {previewFile.content}
                    </pre>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button className="btn-ghost px-2.5 py-1.5 text-[11px]"
                      onClick={() => { addCodeCell(previewFile.read); setPreviewFile(null) }}>
                      <Code2 size={11} /> 插入到新代码块
                    </button>
                    <button className="btn-gradient px-2.5 py-1.5 text-[11px]"
                      onClick={() => { addAndRun(previewFile.read); setPreviewFile(null) }}>
                      <Play size={11} /> 读取并运行
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {cells.length === 0 && (
            <div className="glass flex flex-col items-center gap-3 py-16 text-center">
              <Terminal size={28} className="text-faint" />
              <p className="text-[12.5px] text-faint">还没有任何块，点击上方「加代码块」开始</p>
              <button className="btn-gradient px-4 py-2 text-[12px]" onClick={() => addCodeCell()}>
                <Plus size={13} /> 新建第一个代码块
              </button>
            </div>
          )}

          {cells.map(c => (c.type === 'note' ? (
            <FreeNoteCellView key={c.id} cell={c}
              onMove={moveCell} onDelete={removeCell}
              onChange={(id, source) => patchCell(id, { source })}
              onAddNote={id => insertBelow(id, 'note')}
              onAddCode={id => insertBelow(id, 'code')}
              onToggleEdit={id => patchCell(id, { editing: !cells.find(x => x.id === id)?.editing })} />
          ) : (
            <FreeCodeCellView key={c.id} cell={c} codeIndex={codeIndexMap[c.id]} busy={busy}
              onRun={runCell} onRunTo={runTo} onMove={moveCell} onDelete={removeCell}
              onAddNote={id => insertBelow(id, 'note')}
              onAddCode={id => insertBelow(id, 'code')}
              onChange={(id, source) => patchCell(id, { source })} />
          )))}
        </div>

      </div>

      {/* 底部辅助信息：变量表 / 内核信息 / 快捷键（不占代码区宽度） */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="glass p-4">
          <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-white">
            <Variable size={14} className="text-indigo-300" /> 变量表
          </h4>
          {kernelVars.length === 0 ? (
            <p className="py-6 text-center text-[11.5px] text-faint">
              内核暂无变量，执行赋值代码后在此显示
            </p>
          ) : (
            <div className="max-h-60 space-y-1.5 overflow-auto">
              {kernelVars.map(v => (
                <div key={v.name} className="rounded-lg border border-line bg-white/[0.02] px-3 py-2">
                  <div className="flex items-center gap-2">
                    <b className="num text-[12.5px] text-indigo-300">{v.name}</b>
                    <span className="badge-locked px-1.5 py-0 text-[10px]">{v.type}</span>
                  </div>
                  <div className="num mt-1 truncate text-[11px] text-faint">{v.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="glass p-4">
          <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-white">
            <Cpu size={14} className="text-indigo-300" /> 内核信息
          </h4>
          <dl className="space-y-2">
            {infoRows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2 text-[12px]">
                <dt className="text-faint">{k}</dt>
                <dd className="num shrink-0 text-slate-300">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="glass p-4">
          <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-white">
            <Keyboard size={14} className="text-indigo-300" /> 快捷键
          </h4>
          <ul className="space-y-1.5 text-[11.5px] text-mut">
            <li><span className="num text-slate-300">Shift+Enter / Ctrl+Enter</span> 运行本块</li>
            <li><span className="num text-slate-300">Tab</span> 插入 4 空格缩进</li>
            <li><span className="num text-slate-300">Enter</span> 自动继承缩进</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
 * 页面入口：模式切换仅在 Jupyter 沙箱窗口内部生效
 * ============================================================ */

export default function JupyterSandbox() {
  const [mode, setMode] = useState('lab')
  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex flex-wrap items-center gap-1.5 text-[12.5px] text-faint">
        <span>课程首页</span>
        <span>/</span>
        <b className="text-slate-300">Jupyter 沙箱</b>
        <span className="badge-info ml-2">演示模式 · 模拟执行</span>
        <div className="seg ml-auto">
          <button className={`seg-item flex items-center gap-1.5 ${mode === 'lab' ? 'on' : ''}`}
            onClick={() => setMode('lab')}>
            <BookOpen size={12} /> 实验 Notebook
          </button>
          <button className={`seg-item flex items-center gap-1.5 ${mode === 'free' ? 'on' : ''}`}
            onClick={() => setMode('free')}>
            <Terminal size={12} /> 自由沙箱
          </button>
        </div>
      </div>
      {mode === 'lab' ? <LabNotebook /> : <FreeSandbox />}
    </div>
  )
}
