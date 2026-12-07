import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, CheckCircle2, Coins, Gauge, ShieldAlert, Bell, Check, Eye,
  Zap, Ghost, Timer, TrendingDown, Copy, Clock,
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import { activityPool, alerts as seed, alertTypeMeta, students, tokenTrend } from '../../data'
import { StatCard, Bar as PBar, chartTip, chartGrid, chartAxis, chartLegend, Avatar } from '../../components/ui'
import { useApp } from '../../context'

const iconMap = { zap: Zap, ghost: Ghost, timer: Timer, 'trending-down': TrendingDown, copy: Copy }
const tagMeta = {
  run: { cls: 'badge-pri', label: 'AGENT' },
  edit: { cls: 'badge-info', label: '编辑' },
  ask: { cls: 'badge-doing', label: '提问' },
  submit: { cls: 'badge-ok', label: '提交' },
  kb: { cls: 'badge-info', label: '知识库' },
  view: { cls: 'badge-locked', label: '浏览' },
  warn: { cls: 'badge-bad', label: '频控' },
}
const exp6Meta = { done: 'badge-ok', doing: 'badge-doing', todo: 'badge-locked' }
const exp6Text = { done: '已提交', doing: '进行中', todo: '未开始' }
/* 出现在预警名单中的学生（演示角标） */
const riskSet = new Set(['吴昊', '朱琳', '冯雪', '蒋鑫', '高翔', '罗静'])

export default function Overview() {
  const { toast } = useApp()
  const nav = useNavigate()
  const [list, setList] = useState(seed)
  const [feed, setFeed] = useState(() => {
    const now = Date.now()
    return activityPool.slice(0, 6).map((e, i) => {
      const d = new Date(now - i * 4 * 60000)
      return { ...e, id: i, at: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
    })
  })

  /* 实时活动流：4 秒自动刷新 */
  useEffect(() => {
    const t = setInterval(() => {
      setFeed(f => {
        const e = activityPool[Math.floor(Math.random() * activityPool.length)]
        const now = new Date()
        return [{ ...e, id: Date.now(), at: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}` }, ...f].slice(0, 9)
      })
    }, 4000)
    return () => clearInterval(t)
  }, [])

  const online = students.filter(s => s.online).length
  const done6 = students.filter(s => s.exp6 === 'done').length
  const pending = list.filter(a => a.status === 'pending')

  const expSubmit = [
    ...[1, 2, 3, 4, 5].map(e => ({
      exp: `L${e}`, 完成: students.filter(s => s.progress >= e).length,
      未交: 20 - students.filter(s => s.progress >= e).length,
    })),
    {
      exp: 'L6', 完成: done6, 进行中: students.filter(s => s.exp6 === 'doing').length,
      未交: students.filter(s => s.exp6 === 'todo').length,
    },
  ]
  const totalTok = (students.reduce((s, x) => s + x.token, 0) / 1000).toFixed(1)

  const setStatus = (id, status, note) => setList(l => l.map(a => a.id === id ? { ...a, status, note: note ?? a.note } : a))

  return (
    <div className="animate-fade-up">
      {/* ===== 头部 ===== */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 ring-1 ring-inset ring-indigo-400/25">
          <Gauge size={17} className="text-indigo-300" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-white">课堂总览</h2>
          <p className="text-[11.5px] text-faint">概览 · 实时 · 预警 —— 教室内每台终端的学习状态，支持投屏到大屏</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-1 text-[11.5px] text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" /> LIVE · {online} 人在线
        </span>
      </div>

      {/* ===== KPI ===== */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard icon={Users} label="班级人数" value={20} unit="人 · 工商2401" foot={`${online} 人在线 · 实时`} accent="text-emerald-300" />
        <StatCard icon={CheckCircle2} label="L6 完成率" value={`${Math.round(done6 / 20 * 100)}%`} foot={`${done6} 已交 / ${students.filter(s => s.exp6 === 'doing').length} 进行中 / ${students.filter(s => s.exp6 === 'todo').length} 未开始`} accent="text-amber-300" delay={60} />
        <StatCard icon={Coins} label="本周 Token 消耗" value={totalTok} unit="M" foot="约 ¥21.4 · 云端 DeepSeek" delay={120} />
        <StatCard icon={Gauge} label="推理并发" value="5 / 8" foot="5 路运行中 · 0 人排队" accent="text-cyan-300" delay={180} />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_330px]">
        {/* ===== 左：图表 ===== */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass p-5">
            <h3 className="mb-4 text-[14.5px] font-bold text-white">Token 消耗趋势 <span className="ml-1 text-[11.5px] font-normal text-faint">M / 日</span></h3>
            <div className="h-[210px]">
              <ResponsiveContainer>
                <AreaChart data={tokenTrend} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tokGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...chartGrid} />
                  <XAxis dataKey="d" {...chartAxis} />
                  <YAxis {...chartAxis} />
                  <Tooltip {...chartTip} />
                  <Area type="monotone" dataKey="tok" stroke="#818cf8" strokeWidth={2} fill="url(#tokGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="glass p-5">
            <h3 className="mb-4 text-[14.5px] font-bold text-white">各实验提交进度 <span className="ml-1 text-[11.5px] font-normal text-faint">人</span></h3>
            <div className="h-[210px]">
              <ResponsiveContainer>
                <BarChart data={expSubmit} margin={{ top: 5, right: 5, left: -18, bottom: 0 }} barSize={22}>
                  <CartesianGrid {...chartGrid} />
                  <XAxis dataKey="exp" {...chartAxis} />
                  <YAxis {...chartAxis} />
                  <Tooltip {...chartTip} />
                  <Legend {...chartLegend} />
                  <Bar dataKey="完成" stackId="a" fill="#6366f1" />
                  <Bar dataKey="进行中" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="未交" stackId="a" fill="#94a3b8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ===== 预警（并入总览） ===== */}
          <div className="glass p-5 sm:col-span-2">
            <div className="mb-3.5 flex flex-wrap items-center gap-2">
              <ShieldAlert size={15} className="text-rose-300" />
              <h3 className="text-[14.5px] font-bold text-white">预警待处理</h3>
              <span className="badge-bad">{pending.length} 条</span>
              <span className="ml-auto text-[11px] text-faint">基于 Token 行为 / 对话内容 / 操作序列自动研判 · 最多展示前 4 条</span>
            </div>
            <div className="space-y-2.5">
              {pending.slice(0, 4).map(a => {
                const meta = alertTypeMeta[a.type]
                const Icon = iconMap[meta.icon]
                return (
                  <div key={a.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-line bg-white/[0.02] p-3.5">
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${a.level === 'high' ? 'bg-rose-400/10 ring-1 ring-inset ring-rose-400/25' : 'bg-amber-400/10 ring-1 ring-inset ring-amber-400/25'}`}>
                      <Icon size={14} className={a.level === 'high' ? 'text-rose-300' : 'text-amber-300'} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={meta.cls}>{meta.label}</span>
                        <b className="text-[13px] text-white">{a.student}</b>
                        <span className="num text-[11px] text-faint">{a.sid}</span>
                        <span className="ml-auto text-[11px] text-faint">{a.time}</span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-mut">{a.desc}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => { setStatus(a.id, 'reminded', '已发送课堂提醒'); toast(`提醒已推送到 ${a.student} 的终端`) }}><Bell size={12} /> 提醒</button>
                      <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={() => nav(`/teacher/profile/${a.sid}`)}><Eye size={12} /> 画像</button>
                      <button className="btn-gradient px-3 py-1.5 text-[12px]" onClick={() => { setStatus(a.id, 'resolved', '教师标记已处理'); toast('已标记为已处理') }}><Check size={12} /> 处理</button>
                    </div>
                  </div>
                )
              })}
              {pending.length === 0 && (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <Check size={22} className="text-emerald-300" />
                  <p className="text-[13px] text-mut">全部处理完毕，课堂风平浪静</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ===== 右：实时活动流 ===== */}
        <div className="glass h-fit p-4">
          <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-white">
            <Clock size={14} className="text-emerald-300" /> 实时活动流
            <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" />4s</span>
          </h3>
          <div className="space-y-0.5">
            {feed.map((e, i) => {
              const m = tagMeta[e.tag]
              return (
                <div key={e.id} className={`flex items-start gap-2 rounded-xl p-2 transition-opacity ${i === 0 ? 'animate-fade-up bg-white/[0.04]' : ''} ${i > 5 ? 'opacity-50' : ''}`}>
                  <span className="num mt-0.5 shrink-0 text-[10.5px] text-faint">{e.at}</span>
                  <span className={`${m.cls} shrink-0`}>{m.label}</span>
                  <p className="text-[11.5px] leading-relaxed"><b className="text-slate-200">{e.s}</b> <span className="text-mut">{e.a}</span><br /><span className="text-[10.5px] text-faint">{e.d}</span></p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ===== 学生列表 ===== */}
      <div className="glass mt-5 p-2 pb-0">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <h3 className="text-[14.5px] font-bold text-white">学生列表</h3>
          <span className="text-[11.5px] text-faint">点击行进入学生画像（轨迹 · 对话）</span>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl w-full">
            <thead><tr><th>学号</th><th>姓名</th><th>分组</th><th>实验进度</th><th>L6 状态</th><th>在线</th><th>本周 Token</th><th>求助</th><th>最近活跃</th><th></th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id} className="cursor-pointer" onClick={() => nav(`/teacher/profile/${s.id}`)}>
                  <td className="num text-faint">{s.id}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Avatar name={s.name} size="h-6 w-6" text="text-[10px]" />
                      <b className="text-slate-200">{s.name}</b>
                      {riskSet.has(s.name) && <span title="预警名单" className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />}
                    </div>
                  </td>
                  <td className="text-mut">{s.group}</td>
                  <td><PBar pct={Math.round(s.progress / 8 * 100)} w="w-16" /> <span className="num text-[12px] text-mut">{s.progress}/8</span></td>
                  <td><span className={exp6Meta[s.exp6]}>{exp6Text[s.exp6]}</span></td>
                  <td>{s.online
                    ? <span className="flex items-center gap-1.5 text-[12px] text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" />在线</span>
                    : <span className="text-[12px] text-faint">离线</span>}</td>
                  <td className="num">{s.token}K</td>
                  <td className="num">{s.assists} 次</td>
                  <td className="text-faint">{s.lastActive}</td>
                  <td className="text-indigo-300">画像 ›</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
