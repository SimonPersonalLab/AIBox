import { useEffect } from 'react'
import { createPortal } from 'react-dom'

/* 环形进度 */
export function Ring({ pct = 0, size = 92, stroke = 8, label, sub }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringGrad)" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" /><stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-lg font-bold text-white">{label ?? `${pct}%`}</span>
        {sub && <span className="text-[10px] text-mut">{sub}</span>}
      </div>
    </div>
  )
}

/* 线性进度 */
export function Bar({ pct = 0, w = 'w-24', color = 'linear-gradient(90deg,#6366f1,#22d3ee)' }) {
  return (
    <span className={`inline-block ${w} h-1.5 overflow-hidden rounded-full bg-white/[0.07] align-middle`}>
      <span className="block h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </span>
  )
}

/* KPI 统计卡 */
export function StatCard({ icon: Icon, label, value, unit, foot, accent = 'text-indigo-300', delay = 0 }) {
  return (
    <div className="glass glass-hover p-4 animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-mut">{label}</span>
        {Icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.05]">
            <Icon size={14} className={accent} />
          </span>
        )}
      </div>
      <div className="num mt-1.5 text-[22px] font-bold leading-none text-white">
        {value}<span className="ml-1 text-[12px] font-normal text-faint">{unit}</span>
      </div>
      {foot && <div className="mt-2 text-[11.5px] text-faint">{foot}</div>}
    </div>
  )
}

/* 区块标题 */
export function SectionTitle({ icon: Icon, children, extra }) {
  return (
    <div className="mb-3.5 mt-1 flex items-center gap-2">
      {Icon && <Icon size={16} className="text-indigo-300" />}
      <h3 className="text-[15px] font-bold text-white">{children}</h3>
      {extra && <span className="text-[12px] font-normal text-faint">{extra}</span>}
      <div className="ml-auto">{extra?.node}</div>
    </div>
  )
}

/* 难度星级 */
export function Diff({ n, max = 5 }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`难度 ${n}/${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={`h-1 w-2.5 rounded-full ${i < n ? 'bg-gradient-to-r from-indigo-400 to-cyan-400' : 'bg-white/10'}`} />
      ))}
    </span>
  )
}

/* 开关 */
export function Toggle({ on, onChange, color = '#34d399' }) {
  return (
    <button onClick={() => onChange?.(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${on ? '' : 'bg-white/[0.12]'}`}
      style={on ? { background: color } : undefined}>
      <span className="absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all duration-200"
        style={{ left: on ? 24 : 3 }} />
    </button>
  )
}

/* 弹窗 */
export function Modal({ open, onClose, title, icon: Icon, children, width = 'max-w-lg' }) {
  useEffect(() => {
    const fn = e => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])
  if (!open) return null
  /* Portal 到 body：避免受页面 transform 祖先影响，保证 fixed 定位相对视口居中 */
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="modal-mask" onClick={onClose} />
      <div className={`modal-panel relative w-full ${width} max-h-[86vh] animate-fade-up overflow-y-auto p-5`}>
        <div className="mb-4 flex items-center gap-2">
          {Icon && <Icon size={16} className="text-indigo-300" />}
          <h3 className="text-[15px] font-bold text-white">{title}</h3>
          <button onClick={onClose} className="ml-auto rounded-lg p-1 text-faint hover:bg-white/5 hover:text-white">✕</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

/* 头像 */
export function Avatar({ name, gradient = 'from-indigo-400 to-indigo-600', size = 'h-7 w-7', text = 'text-[12px]' }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} ${text} font-semibold text-white`}>
      {name?.[0]}
    </span>
  )
}

/* 图表通用 Tooltip */
export const chartTip = {
  contentStyle: {
    background: '#161625', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12,
    fontSize: 12, color: '#e2e8f0', boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
  },
  labelStyle: { color: '#8b90a5' },
  cursor: { fill: 'rgba(255,255,255,0.04)' },
}

export const chartGrid = { stroke: 'rgba(255,255,255,0.06)', strokeDasharray: '3 6', vertical: false }
export const chartAxis = { stroke: 'rgba(226,232,240,0.55)', fill: 'rgba(226,232,240,0.55)', fontSize: 11, tickLine: false, axisLine: false }
export const chartLegend = { wrapperStyle: { fontSize: 11, color: '#8b90a5' }, iconSize: 9, iconType: 'circle' }
