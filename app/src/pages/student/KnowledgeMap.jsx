import { useNavigate } from 'react-router-dom'
import { Network, Star, Lock, CircleCheck, BookOpen, FlaskConical } from 'lucide-react'
import { units, domains, labs, statusMeta, typeMeta } from '../../knowledge'
import { useApp } from '../../context'

const W = 1060, H = 470

export default function KnowledgeMap() {
  const nav = useNavigate()
  const { toast } = useApp()

  const stat = k => units.filter(u => u.status === k).length
  const packUnitIds = new Set(units.filter(u => u.inPack).map(u => u.id))

  const click = u => {
    if (u.status === 'locked') return toast(`先完成前置：${u.deps.map(d => units.find(x => x.id === d).title).join('、')}`)
    nav(`/student/unit/${u.id}`)
  }

  return (
    <div className="animate-fade-up">
      {/* 头部 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Network size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">知识地图</h2>
          <p className="text-[11.5px] text-faint">六大领域 {units.length} 个知识单元 · 依赖关系即学习顺序 · 亮色路径为老师下发的课程包</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-3 text-[11.5px]">
          {Object.entries(statusMeta).map(([k, m]) => (
            <span key={k} className="flex items-center gap-1.5 text-mut">
              <span className="h-2 w-2 rounded-full" style={{ background: m.dot }} />{m.label}
              <b className="num text-slate-200">{stat(k)}</b>
            </span>
          ))}
          <span className="flex items-center gap-1 text-mut"><Star size={11} className="text-amber-300" />自主探索</span>
        </div>
      </div>

      {/* 图谱 */}
      <div className="glass overflow-x-auto p-2">
        <svg width={W} height={H} className="min-w-[1060px]">
          <defs>
            <linearGradient id="edgeHi" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* 领域分区分隔 + 名称 */}
          {domains.map(d => {
            const xs = units.filter(u => u.dom === d.key).map(u => u.x)
            const cx = Math.min(...xs) - 44
            return (
              <g key={d.key}>
                <rect x={cx} y={8} width="160" height={H - 24} rx={14} fill={d.color} opacity="0.045" />
                <rect x={cx} y={8} width="3" height={H - 24} rx={2} fill={d.color} opacity="0.5" />
                <text x={cx + 14} y={30} fill={d.color} fontSize="12.5" fontWeight="700">{d.name}</text>
                <text x={cx + 14} y={46} fill="#5b5f73" fontSize="10.5">
                  {units.filter(u => u.dom === d.key).filter(u => u.status === 'mastered').length}/{units.filter(u => u.dom === d.key).length} 已掌握
                </text>
              </g>
            )
          })}

          {/* 依赖边 */}
          {units.flatMap(u => u.deps.map(d => {
            const from = units.find(x => x.id === d), to = u
            const hi = from.inPack && to.inPack && from.status !== 'locked'
            const x1 = from.x + 8, y1 = from.y, x2 = to.x - 8, y2 = to.y
            const mx = (x1 + x2) / 2
            return (
              <path key={d + u.id} d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                fill="none" stroke={hi ? 'url(#edgeHi)' : 'rgba(255,255,255,0.16)'}
                strokeWidth={hi ? 1.8 : 1.2} strokeDasharray={hi ? undefined : '4 4'} />
            )
          }))}

          {/* 节点 */}
          {units.map(u => {
            const m = statusMeta[u.status]
            const r = 8
            const flip = u.x >= 900 // 最后一列文字放节点左侧，避免超出画布
            const tx = flip ? -16 : 16
            const anchor = flip ? 'end' : 'start'
            return (
              <g key={u.id} transform={`translate(${u.x},${u.y})`} className="cursor-pointer" onClick={() => click(u)}>
                <circle r={r + 6} fill="transparent" />
                {u.status === 'mastered' ? (
                  <circle r={r} fill={m.dot} />
                ) : u.status === 'learning' ? (
                  <>
                    <circle r={r} fill="#101019" stroke={m.dot} strokeWidth="2" />
                    <path d={`M 0 -${r} A ${r} ${r} 0 1 1 ${r * Math.sin(2 * Math.PI * u.mastery / 100)} ${-r * Math.cos(2 * Math.PI * u.mastery / 100)}`}
                      fill="none" stroke={m.dot} strokeWidth="2.5" strokeLinecap="round" />
                  </>
                ) : (
                  <circle r={r} fill="#101019" stroke={m.dot} strokeWidth="2" strokeDasharray={u.status === 'locked' ? '2.5 2.5' : undefined} />
                )}
                {u.status === 'mastered' && <CircleCheck size={10} x={-5} y={-5} color="#06120c" strokeWidth={3.2} />}
                {u.extra && <Star size={11} x={flip ? -17 : 6} y={-17} className="fill-amber-300 text-amber-300" />}
                <text x={tx} y={-2} textAnchor={anchor} fill={u.status === 'locked' ? '#5b5f73' : '#e2e8f0'} fontSize="11.5" fontWeight={u.status === 'learning' ? 700 : 500}>
                  {u.title}
                </text>
                <text x={tx} y={11} textAnchor={anchor} fill="#5b5f73" fontSize="10">
                  {typeMeta[u.type].label} · {u.min} 分钟{u.mastery > 0 && u.status !== 'mastered' ? ` · 掌握 ${u.mastery}%` : ''}
                  {!u.inPack ? ' · 未安排（可自学）' : ''}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* 图谱下的单元流 + 实验关联 */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="glass p-5">
          <h3 className="mb-3 flex items-center gap-2 text-[14.5px] font-bold text-white"><BookOpen size={14} className="text-indigo-300" /> 下一步推荐（按依赖拓扑）</h3>
          <div className="space-y-2">
            {units.filter(u => u.status === 'learning' || u.status === 'available').map(u => (
              <button key={u.id} onClick={() => click(u)}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-white/[0.02] p-3 text-left transition-all hover:border-indigo-400/40">
                <span className={`h-2 w-2 shrink-0 rounded-full ${u.status === 'learning' ? 'bg-amber-400' : 'bg-indigo-400'}`} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-slate-200">{u.title}</div>
                  <div className="text-[11px] text-faint">{domains.find(d => d.key === u.dom).name} · {u.min} 分钟{u.status === 'learning' ? ` · 已学 ${u.mastery}%` : ''}</div>
                </div>
                {u.status === 'learning'
                  ? <span className="badge-doing">继续</span>
                  : <span className="badge-pri">开始</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="glass p-5">
          <h3 className="mb-3 flex items-center gap-2 text-[14.5px] font-bold text-white"><FlaskConical size={14} className="text-cyan-300" /> 单元 × 实验对对碰</h3>
          <p className="mb-3 text-[11.5px] text-faint">学完单元即可点亮对应实验的「先修达标」</p>
          <div className="space-y-2.5">
            {labs.slice(4, 8).map(l => {
              const ready = l.requires.every(r => units.find(u => u.id === r).status === 'mastered')
              return (
                <div key={l.no} className="flex items-center gap-2.5 rounded-xl border border-line bg-white/[0.02] p-2.5">
                  <span className={`num w-8 shrink-0 rounded-lg py-0.5 text-center text-[11px] font-bold ${ready ? 'bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/25' : 'bg-white/5 text-faint'}`}>{l.code}</span>
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-slate-300">{l.title.split(' · ')[1]}</span>
                  <span className="flex shrink-0 gap-1">
                    {l.requires.map(r => (
                      <button key={r} onClick={() => click(units.find(u => u.id === r))}
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${units.find(u => u.id === r).status === 'mastered' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>
                        {r.replace('u', 'U')}
                      </button>
                    ))}
                  </span>
                  {ready ? <span className="badge-ok shrink-0">先修达标</span> : <span className="badge-doing shrink-0"><Lock size={10} />先修中</span>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
