/* ============================================================
 * outputs.jsx — 引导式实验富输出组件
 * 全部复用项目现有设计 token（glass / badge-* / tbl / num 等），
 * 不修改任何全局样式。
 * ============================================================ */

import {
  Wrench, CheckCircle2, AlertTriangle, Info, ChevronRight,
  BarChart3, Activity, FileJson, ShieldAlert, Lightbulb, Eye,
} from 'lucide-react'

/* ---------------- 日志 ---------------- */

export function LogView({ level, text }) {
  if (level === 'info') {
    return (
      <div className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-faint">
        <Info size={12} className="mt-0.5 shrink-0" />
        <span>{text}</span>
      </div>
    )
  }
  if (level === 'warn') {
    return (
      <div className="flex items-start gap-1.5 text-[12px] leading-relaxed text-amber-300">
        <AlertTriangle size={12} className="mt-0.5 shrink-0" />
        <span>{text}</span>
      </div>
    )
  }
  return (
    <pre className="whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-slate-200">
      {text}
    </pre>
  )
}

/* ---------------- 进度条 ---------------- */

export function ProgressView({ label, pct, done }) {
  return (
    <div className="rounded-lg border border-line bg-white/[0.02] px-3 py-2.5">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11.5px] text-mut">
        {done
          ? <CheckCircle2 size={12} className="text-emerald-400" />
          : <Activity size={12} className="animate-pulse text-indigo-300" />}
        <span>{label}</span>
        <span className="num ml-auto text-slate-300">{pct}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full transition-all duration-150"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg,#6366f1,#22d3ee)',
          }}
        />
      </div>
    </div>
  )
}

/* ---------------- 工具调用卡片 ---------------- */

export function ToolCallView({ name, params, returns, latency }) {
  return (
    <div className="rounded-lg border border-indigo-400/20 bg-indigo-500/[0.06] p-3">
      <div className="mb-2 flex items-center gap-1.5">
        <Wrench size={12} className="text-indigo-300" />
        <b className="num text-[12px] font-semibold text-indigo-300">{name}</b>
        <span className="num ml-auto text-[10.5px] text-faint">{latency}ms</span>
      </div>
      <div className="space-y-1 rounded-lg bg-white/[0.03] px-2.5 py-2">
        <div className="text-[10px] font-medium tracking-wider text-faint">入参</div>
        {Object.entries(params).map(([k, v]) => (
          <div key={k} className="flex items-center gap-2 text-[11.5px]">
            <span className="shrink-0 text-mut">{k}</span>
            <ChevronRight size={10} className="shrink-0 text-faint" />
            <span className="num truncate text-slate-300">{String(v)}</span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 space-y-1 rounded-lg bg-white/[0.03] px-2.5 py-2">
        <div className="text-[10px] font-medium tracking-wider text-faint">返回</div>
        {Object.entries(returns).map(([k, v]) => (
          <div key={k} className="flex items-center gap-2 text-[11.5px]">
            <span className="shrink-0 text-mut">{k}</span>
            <ChevronRight size={10} className="shrink-0 text-faint" />
            <span className="num truncate text-emerald-300">{String(v)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- 表格 ---------------- */

function TablePayload({ payload }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="tbl">
        <thead>
          <tr>
            {payload.columns.map(c => <th key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {payload.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => <td key={j} className="num">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------------- 折线图 ---------------- */

function LineChart({ data, title }) {
  const w = 640, h = 210, pad = 36
  const min = Math.min(...data), max = Math.max(...data)
  const xy = data.map((v, i) => [
    pad + i * (w - pad * 2) / (data.length - 1),
    h - pad - (v - min) * (h - pad * 2) / (max - min || 1),
  ])
  const linePath = xy.map((p, i) =>
    `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const areaPath =
    `${linePath} L${xy[xy.length - 1][0].toFixed(1)},${h - pad} L${xy[0][0].toFixed(1)},${h - pad} Z`
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-slate-200">
        <Activity size={12} className="text-cyan-300" />{title}
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <defs>
          <linearGradient id="nbLineArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(99,102,241,0.28)" />
            <stop offset="100%" stopColor="rgba(99,102,241,0.02)" />
          </linearGradient>
          <linearGradient id="nbLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map(i => {
          const y = pad + i * (h - pad * 2) / 3
          return (
            <g key={i}>
              <line x1={pad} y1={y} x2={w - pad} y2={y}
                stroke="rgba(148,163,184,0.18)" strokeDasharray="4 5" />
              <text x={6} y={y + 4} fontSize="10" className="num" fill="#8b90a5">
                {(max - (max - min) * i / 3).toFixed(0)}
              </text>
            </g>
          )
        })}
        <path d={areaPath} fill="url(#nbLineArea)" />
        <path d={linePath} fill="none" stroke="url(#nbLine)" strokeWidth="2" />
        {xy.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="2.4" fill="#22d3ee" />)}
      </svg>
    </div>
  )
}

/* ---------------- 柱状图 ---------------- */

function BarChart({ labels, series, title }) {
  const w = 640, h = 220, pad = 40
  const data = series[0].data
  const max = Math.max(...data) * 1.15
  const slot = (w - pad * 2) / data.length
  const barW = Math.min(64, slot * 0.55)
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-slate-200">
        <BarChart3 size={12} className="text-indigo-300" />{title}
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <defs>
          <linearGradient id="nbBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map(i => {
          const y = pad + i * (h - pad * 2) / 3
          return (
            <g key={i}>
              <line x1={pad} y1={y} x2={w - pad} y2={y}
                stroke="rgba(148,163,184,0.18)" strokeDasharray="4 5" />
              <text x={6} y={y + 4} fontSize="10" className="num" fill="#8b90a5">
                {Math.round(max - max * i / 3).toLocaleString()}
              </text>
            </g>
          )
        })}
        {data.map((v, i) => {
          const bh = v / max * (h - pad * 2)
          const x = pad + slot * i + (slot - barW) / 2
          const y = h - pad - bh
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={bh} rx="5" fill="url(#nbBar)" />
              <text x={x + barW / 2} y={y - 5} textAnchor="middle"
                fontSize="10" className="num" fill="#8b90a5">
                {v.toLocaleString()}
              </text>
              <text x={x + barW / 2} y={h - pad + 16} textAnchor="middle"
                fontSize="11" fill="#8b90a5">
                {labels[i]}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ---------------- 指标卡 ---------------- */

function MetricsPayload({ payload }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {payload.items.map(it => (
        <div key={it.label} className="rounded-xl border border-line bg-white/[0.02] px-3 py-2.5">
          <div className="text-[11px] text-mut">{it.label}</div>
          <div className="num mt-1 text-[18px] font-bold leading-none text-white">
            {it.value}<span className="ml-1 text-[10.5px] font-normal text-faint">{it.unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------------- 数据质量报告 ---------------- */

function QualityPayload({ payload }) {
  return (
    <div className="rounded-lg border border-line bg-white/[0.02] p-3">
      <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-slate-200">
        <ShieldAlert size={12} className="text-amber-300" /> 数据质量扫描
      </div>
      <div className="space-y-1.5">
        {payload.items.map(it => (
          <div key={it.issue} className="flex items-center gap-2 text-[12px]">
            <span className={`h-1.5 w-1.5 rounded-full ${it.level === 'bad' ? 'bg-rose-400' : 'bg-amber-400'}`} />
            <span className="text-slate-300">{it.issue}</span>
            <span className="num ml-auto text-faint">× {it.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- JSON 块 ---------------- */

function JsonPayload({ payload }) {
  return (
    <div className="rounded-lg border border-line bg-white/[0.02] p-3">
      <div className="mb-1 flex items-center gap-1.5 text-[11.5px] text-mut">
        <FileJson size={12} className="text-cyan-300" /> JSON 输出
      </div>
      <pre className="num overflow-x-auto text-[11.5px] leading-relaxed text-cyan-200">
        {JSON.stringify(payload.obj, null, 2)}
      </pre>
    </div>
  )
}

/* ---------------- 结果分发 ---------------- */

export function ResultView({ payload }) {
  switch (payload.kind) {
    case 'table':
      return <TablePayload payload={payload} />
    case 'line':
      return <LineChart data={payload.data} title={payload.title} />
    case 'bar':
      return <BarChart labels={payload.labels} series={payload.series} title={payload.title} />
    case 'metrics':
      return <MetricsPayload payload={payload} />
    case 'quality':
      return <QualityPayload payload={payload} />
    case 'json':
      return <JsonPayload payload={payload} />
    case 'chart':
      return <LineChart data={payload.data} title={payload.title} />
    default:
      return <pre className="num text-[12.5px] text-cyan-200">{payload.value}</pre>
  }
}

/* ---------------- Markdown 单元格 ---------------- */

export function MarkdownBlocks({ blocks }) {
  return (
    <div className="space-y-2.5 px-1 py-1">
      {blocks.map((b, i) => {
        if (b.h) {
          return <h4 key={i} className="text-[13.5px] font-bold text-white">{b.h}</h4>
        }
        if (b.p) {
          return <p key={i} className="text-[12.5px] leading-relaxed text-mut">{b.p}</p>
        }
        if (b.list) {
          return (
            <ul key={i} className="space-y-1.5">
              {b.list.map((l, j) => (
                <li key={j} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-300">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          )
        }
        if (b.callout) {
          return (
            <div key={i}
              className="rounded-lg border border-indigo-400/20 bg-indigo-500/[0.07] px-3 py-2 text-[11.5px] leading-relaxed text-indigo-200">
              {b.callout}
            </div>
          )
        }
        if (b.concept) {
          return (
            <div key={i}
              className="rounded-lg border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold text-amber-300">
                <Lightbulb size={12} /> 关键概念
              </div>
              <p className="text-[12px] leading-relaxed text-slate-300">{b.concept}</p>
            </div>
          )
        }
        if (b.expected) {
          return (
            <div key={i}
              className="rounded-lg border border-cyan-400/20 bg-cyan-400/[0.05] px-3 py-2.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-cyan-300">
                <Eye size={12} /> 运行后你将看到
              </div>
              <ul className="space-y-1">
                {b.expected.map((l, j) => (
                  <li key={j} className="flex items-start gap-1.5 text-[12px] leading-relaxed text-slate-300">
                    <ChevronRight size={11} className="mt-1 shrink-0 text-cyan-400" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        }
        return null
      })}
    </div>
  )
}
