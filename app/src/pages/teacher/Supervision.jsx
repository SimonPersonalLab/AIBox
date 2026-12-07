import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert, Zap, Ghost, Timer, TrendingDown, Copy, Bell, Check, Eye, Settings2 } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { alerts as seed, alertRules, alertTypeMeta, activeHours, students } from '../../data'
import { Toggle, SectionTitle, chartTip, chartGrid, chartAxis } from '../../components/ui'
import { useApp } from '../../context'

const iconMap = { zap: Zap, ghost: Ghost, timer: Timer, 'trending-down': TrendingDown, copy: Copy }

export default function Supervision() {
  const { toast } = useApp()
  const nav = useNavigate()
  const [list, setList] = useState(seed)
  const [rules, setRules] = useState(alertRules)
  const [tab, setTab] = useState('pending')

  const pending = list.filter(a => a.status === 'pending')
  const done = list.filter(a => a.status !== 'pending')
  const shown = tab === 'pending' ? pending : done
  const topTokens = [...students].sort((a, b) => b.token - a.token).slice(0, 8).map(s => ({ name: s.name, tok: s.token }))

  const setStatus = (id, status, note) => {
    setList(l => l.map(a => a.id === id ? { ...a, status, note: note ?? a.note } : a))
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-400/10 ring-1 ring-inset ring-rose-400/25">
          <ShieldAlert size={15} className="text-rose-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">学习监督 · 预警中心</h2>
          <p className="text-[11.5px] text-faint">盒子基于 Token 行为 / 对话内容 / 操作序列自动研判，教师一键处置</p>
        </div>
        <span className="ml-auto badge-bad px-3 py-1">{pending.length} 条待处理</span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div>
          {/* 处理状态切换 */}
          <div className="seg mb-3.5 w-fit">
            <button className={`seg-item ${tab === 'pending' ? 'on' : ''}`} onClick={() => setTab('pending')}>待处理 ({pending.length})</button>
            <button className={`seg-item ${tab === 'done' ? 'on' : ''}`} onClick={() => setTab('done')}>已处理 ({done.length})</button>
          </div>

          <div className="space-y-2.5">
            {shown.length === 0 && (
              <div className="glass flex flex-col items-center gap-2 p-10 text-center">
                <Check size={22} className="text-emerald-300" />
                <p className="text-[13px] text-mut">全部处理完毕，课堂风平浪静</p>
              </div>
            )}
            {shown.map(a => {
              const meta = alertTypeMeta[a.type]
              const Icon = iconMap[meta.icon]
              const resolved = a.status !== 'pending'
              return (
                <div key={a.id} className={`glass p-4 ${resolved ? 'opacity-70' : ''}`}>
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${a.level === 'high' ? 'bg-rose-400/10 ring-1 ring-inset ring-rose-400/25' : 'bg-amber-400/10 ring-1 ring-inset ring-amber-400/25'}`}>
                      <Icon size={14} className={a.level === 'high' ? 'text-rose-300' : 'text-amber-300'} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={meta.cls}>{meta.label}</span>
                        <b className="text-[13.5px] text-white">{a.student}</b>
                        <span className="num text-[11px] text-faint">{a.sid}</span>
                        <span className="ml-auto text-[11px] text-faint">{a.time}</span>
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-mut">{a.desc}</p>
                      {resolved && a.note && <p className="mt-1.5 text-[11.5px] text-emerald-300/80">处置备注：{a.note}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {!resolved ? (
                          <>
                            <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => { setStatus(a.id, 'reminded', '已发送课堂提醒'); toast(`提醒已推送到 ${a.student} 的终端`) }}><Bell size={12} /> 发送提醒</button>
                            <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => nav(`/teacher/trajectory/${a.sid}`)}><Eye size={12} /> 查看轨迹</button>
                            <button className="btn-gradient px-3 py-1.5 text-[12px]" onClick={() => { setStatus(a.id, 'resolved', '教师标记已处理'); toast('已标记为已处理') }}><Check size={12} /> 标记已处理</button>
                          </>
                        ) : (
                          <>
                            <span className={a.status === 'resolved' ? 'badge-ok' : 'badge-doing'}>{a.status === 'resolved' ? '已处理' : '已提醒'}</span>
                            <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => nav(`/teacher/trajectory/${a.sid}`)}><Eye size={12} /> 查看轨迹</button>
                            <button className="text-[12px] text-faint hover:text-slate-300" onClick={() => setStatus(a.id, 'pending')}>撤销</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 侧栏：规则 + 图表 */}
        <div className="space-y-4">
          <div className="glass p-4">
            <SectionTitle icon={Settings2}>预警规则</SectionTitle>
            <div className="space-y-3.5">
              {rules.map(r => (
                <div key={r.key} className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <b className="text-[12.5px] text-slate-200">{r.name} <span className="ml-1 num text-[10.5px] text-rose-300/80">{r.count} 条</span></b>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-faint">{r.desc}</p>
                  </div>
                  <Toggle on={r.on} onChange={v => { setRules(rs => rs.map(x => x.key === r.key ? { ...x, on: v } : x)); toast(`${r.name} 已${v ? '开启' : '关闭'}`) }} />
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-4">
            <SectionTitle>Token 消耗 Top 8</SectionTitle>
            <div className="h-[200px]">
              <ResponsiveContainer>
                <BarChart data={topTokens} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }} barSize={12}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" {...chartAxis} />
                  <YAxis type="category" dataKey="name" width={52} {...chartAxis} />
                  <Tooltip {...chartTip} />
                  <Bar dataKey="tok" radius={[0, 6, 6, 0]}>
                    {topTokens.map((e, i) => <Cell key={e.name} fill={i === 0 ? '#f87171' : i < 2 ? '#f59e0b' : '#6366f1'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] leading-relaxed text-faint">班均 141K / 周 · 红色为超 3 倍异常，建议结合轨迹人工核实</p>
          </div>

          <div className="glass p-4">
            <SectionTitle>今日活跃时段</SectionTitle>
            <div className="h-[150px]">
              <ResponsiveContainer>
                <AreaChart data={activeHours} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...chartGrid} />
                  <XAxis dataKey="h" {...chartAxis} />
                  <YAxis {...chartAxis} />
                  <Tooltip {...chartTip} />
                  <Area type="monotone" dataKey="n" stroke="#22d3ee" strokeWidth={2} fill="url(#actGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
